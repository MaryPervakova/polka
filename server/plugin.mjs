import { createStore } from "./store.mjs";
import { problem } from "./constants.mjs";
import { validate } from "./store.mjs";
import { randomUUID } from "node:crypto";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve, join } from "node:path";

// Local-only Vite middleware. No corporate identity or network deployment is claimed.
export function polkaApi() {
  async function configure(server) {
    const directory = resolve(process.env.POLKA_DATA_DIR || "data");
    let store;
    let initializationError;
    try {
      store = await createStore(directory);
    } catch (error) {
      initializationError = error;
    }
    server.httpServer?.once("close", () => {
      void store?.close();
    });
    server.middlewares.use(async (req, res, next) => {
      const url = new URL(req.url, "http://localhost");
      if (!url.pathname.startsWith("/api/")) return next();
      const respond = (status, body) => {
        res.statusCode = status;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(JSON.stringify(body));
      };
      try {
        if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/.test(req.headers.host || ""))
          throw problem("Доступ разрешён только с этого компьютера.", 403);
        if (
          req.headers.origin &&
          new URL(req.headers.origin).host !== req.headers.host
        )
          throw problem("Запрос с другого сайта отклонён.", 403);
        if (initializationError) throw initializationError;
        if (req.method === "GET" && url.pathname === "/api/state")
          return respond(200, await store.read());
        if (
          req.method === "GET" &&
          /^\/api\/previews\/[a-f0-9-]+\.(png|jpg|webp)$/.test(url.pathname)
        ) {
          const key = url.pathname.split("/").pop();
          const bytes = await readFile(join(directory, "previews", key));
          res.setHeader(
            "Content-Type",
            key.endsWith("png")
              ? "image/png"
              : key.endsWith("webp")
                ? "image/webp"
                : "image/jpeg",
          );
          res.setHeader("X-Content-Type-Options", "nosniff");
          res.end(bytes);
          return;
        }
        if (req.method !== "POST" || url.pathname !== "/api/command")
          throw problem("Неизвестный запрос.", 404);
        if (!req.headers["content-type"]?.startsWith("application/json"))
          throw problem("Ожидается JSON.", 415);
        let body = "";
        for await (const part of req) {
          body += part;
          if (Buffer.byteLength(body) > 16 * 1024 * 1024)
            throw problem(
              "Запрос превышает технический предел 16 МиБ. Введённое осталось в форме.",
              413,
            );
        }
        const command = JSON.parse(body);
        const result = await store.mutate(async (state) => {
          if (command.action === "save") {
            const input = command.card;
            const previous = state.cards.find((c) => c.id === input.id);
            if (input.id && (!previous || previous.version !== input.version))
              throw problem(
                "Карточка уже изменена. Ваши правки остались в форме.",
                409,
                { code: "conflict", cardId: input.id },
              );
            if (previous?.deletedAt)
              throw problem("Сначала восстановите карточку из корзины.", 409);
            const now = new Date().toISOString();
            const card = {
              ...input,
              metrikaUrl: Object.hasOwn(input, "metrikaUrl")
                ? input.metrikaUrl
                : (previous?.metrikaUrl ?? ""),
              libraryLinks: Object.hasOwn(input, "libraryLinks")
                ? input.libraryLinks
                : (previous?.libraryLinks ?? []),
              id: previous?.id || randomUUID(),
              version: (previous?.version || 0) + 1,
              createdAt: previous?.createdAt || now,
              editedAt: now,
              deletedAt: "",
              order: state.revision + 1,
              preview: previous?.preview || "",
            };
            validate(card, state, previous);
            if (command.preview) {
              const match =
                /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(
                  command.preview,
                );
              if (!match)
                throw problem("Выберите PNG, JPG или WebP размером до 5 МБ.");
              const bytes = Buffer.from(match[2], "base64");
              if (bytes.length > 5000000)
                throw problem("Размер превью превышает 5 МБ.");
              const valid =
                match[1] === "png"
                  ? bytes
                      .subarray(0, 8)
                      .equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
                  : match[1] === "jpeg"
                    ? bytes[0] === 255 && bytes[1] === 216
                    : bytes.toString("ascii", 0, 4) === "RIFF" &&
                      bytes.toString("ascii", 8, 12) === "WEBP";
              if (!valid)
                throw problem(
                  "Содержимое файла не соответствует формату изображения.",
                );
              const key = `${randomUUID()}.${match[1] === "jpeg" ? "jpg" : match[1]}`;
              await mkdir(join(directory, "previews"), { recursive: true });
              await writeFile(join(directory, "previews", key), bytes, {
                flag: "wx",
              });
              card.preview = `/api/previews/${key}`;
            }
            state.cards = state.cards
              .filter((c) => c.id !== card.id)
              .concat(card);
            return card.id;
          }
          if (["trash", "restore", "purge"].includes(command.action)) {
            const card = state.cards.find((c) => c.id === command.id);
            if (!card || card.version !== command.version)
              throw problem("Карточка уже изменена. Обновите страницу.", 409, {
                code: "conflict",
                cardId: command.id,
              });
            if (
              (command.action === "trash" && card.deletedAt) ||
              (command.action !== "trash" && !card.deletedAt)
            )
              throw problem(
                "Состояние карточки изменилось. Обновите страницу.",
                409,
              );
            if (command.action === "purge")
              state.cards = state.cards.filter((c) => c.id !== card.id);
            else {
              card.deletedAt =
                command.action === "trash" ? new Date().toISOString() : "";
              card.version++;
            }
            return card.id;
          }
          if (command.action === "dictionary") {
            if (command.revision !== state.revision)
              throw problem(
                "Справочники изменились. Обновите страницу и повторите действие.",
                409,
              );
            if (!["topics", "tags"].includes(command.kind))
              throw problem("Неизвестный справочник.");
            const list = state[command.kind];
            const item = list.find((t) => t.id === command.id);
            if (command.operation === "add") {
              const name = String(command.name || "")
                .trim()
                .normalize("NFC");
              if (!name) throw problem("Введите название.");
              const existing = list.find(
                (t) => t.name.trim().normalize("NFC") === name,
              );
              if (existing) {
                if (command.kind === "tags" && !existing.selectable)
                  existing.selectable = true;
                else throw problem("Такое название уже есть.");
                return existing.id;
              }
              const newItem = {
                id: randomUUID(),
                name,
                ...(command.kind === "tags" ? { selectable: true } : {}),
              };
              list.push(newItem);
              return newItem.id;
            }
            if (!item) throw problem("Запись не найдена.", 404);
            if (command.operation === "rename" && command.kind === "topics") {
              const name = String(command.name || "").trim();
              if (!name) throw problem("Введите название.");
              if (list.some((t) => t.id !== item.id && t.name === name))
                throw problem("Такое название уже есть.");
              item.name = name;
            } else if (command.operation === "delete") {
              if (command.kind === "tags") item.selectable = false;
              else {
                state.topics = list.filter((t) => t.id !== item.id);
                state.cards.forEach((c) => {
                  if (c.topic === item.id) {
                    c.topic = "";
                    c.version++;
                  }
                });
              }
            } else throw problem("Это действие недоступно.");
            return item.id;
          }
          throw problem("Неизвестное действие.");
        });
        respond(200, result);
      } catch (error) {
        respond(error.status || 500, {
          message: error.status
            ? error.message
            : "Не удалось прочитать или сохранить Excel-файл. Введённое осталось в форме.",
          code: error.code,
          cardId: error.cardId,
        });
      }
    });
  }
  return {
    name: "polka-local-excel",
    configureServer: configure,
    configurePreviewServer: configure,
  };
}
