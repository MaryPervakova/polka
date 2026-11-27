import ExcelJS from "exceljs";
import {
  mkdir,
  readFile,
  writeFile,
  rename,
  copyFile,
  open,
  unlink,
} from "node:fs/promises";
import { join, resolve } from "node:path";
import { randomUUID, createHash } from "node:crypto";
import { readFileSync, unlinkSync } from "node:fs";
import { TAGS, TOPICS, STATUSES, pageId, problem } from "./constants.mjs";

const columns = {
  Cards: [
    "id",
    "title",
    "type",
    "status",
    "topic_id",
    "customer",
    "responsible_id",
    "started_on",
    "started_on_raw",
    "task_log",
    "last_change_on",
    "last_change_on_raw",
    "last_change_description",
    "repository_url",
    "record_version",
    "created_at",
    "edited_at",
    "deleted_at",
    "sort_sequence",
  ],
  Variants: [
    "id",
    "card_id",
    "position",
    "label",
    "tilda_url",
    "tilda_page_id",
    "published_url",
  ],
  Links: ["id", "card_id", "kind", "position", "url", "label"],
  People: [
    "id",
    "display_name",
    "responsible_selectable",
    "executor_selectable",
  ],
  CardPeople: ["card_id", "person_id", "position"],
  Topics: ["id", "name", "position"],
  Tags: ["id", "name", "selectable"],
  CardTags: ["card_id", "tag_id", "position"],
  Previews: ["id", "card_id", "storage_key", "mime_type", "byte_size"],
  ImportMap: [
    "id",
    "source_snapshot_id",
    "source_sheet_id",
    "source_row",
    "card_id",
    "source_sheet_position",
    "source_row_position",
  ],
  TextChunks: ["owner_sheet", "owner_id", "field", "part_index", "value"],
  Meta: ["key", "value"],
};
const fields = {
  title: "title",
  type: "type",
  status: "status",
  topic: "topic_id",
  customer: "customer",
  responsible: "responsible_id",
  started: "started_on",
  startedRaw: "started_on_raw",
  taskLog: "task_log",
  changed: "last_change_on",
  changedRaw: "last_change_on_raw",
  changeDescription: "last_change_description",
  repository: "repository_url",
  version: "record_version",
  createdAt: "created_at",
  editedAt: "edited_at",
  deletedAt: "deleted_at",
  order: "sort_sequence",
};
const hash = (bytes) => createHash("sha256").update(bytes).digest("hex");

export async function encode(state) {
  const book = new ExcelJS.Workbook();
  for (const [name, keys] of Object.entries(columns)) {
    const s = book.addWorksheet(name);
    s.columns = keys.map((key) => ({ header: key, key, width: 24 }));
    s.views = [{ state: "frozen", ySplit: 1 }];
  }
  function add(sheet, data) {
    const row = { ...data };
    for (const [field, value] of Object.entries(row)) {
      if (typeof value !== "string") continue;
      let part = "";
      let lines = 0;
      let index = 0;
      if ([...value].length <= 8000 && (value.match(/\n/g) || []).length <= 200)
        continue;
      for (const char of value) {
        if (part.length >= 8000 || lines >= 200) {
          book
            .getWorksheet("TextChunks")
            .addRow([sheet, String(data.id), field, index++, part]);
          part = "";
          lines = 0;
        }
        part += char;
        if (char === "\n") lines++;
      }
      if (part)
        book
          .getWorksheet("TextChunks")
          .addRow([sheet, String(data.id), field, index, part]);
      row[field] = "";
    }
    book.getWorksheet(sheet).addRow(row);
  }
  for (const card of state.cards) {
    add("Cards", {
      id: card.id,
      ...Object.fromEntries(
        Object.entries(fields).map(([field, column]) => [column, card[field]]),
      ),
    });
    card.variants.forEach((v, i) =>
      add("Variants", {
        id: `${card.id}:v${i}`,
        card_id: card.id,
        position: i,
        label: v.label,
        tilda_url: v.tilda,
        tilda_page_id: pageId(v.tilda),
        published_url: v.published,
      }),
    );
    for (const kind of ["tz", "figma"])
      card[kind].forEach((url, i) =>
        add("Links", {
          id: `${card.id}:${kind}${i}`,
          card_id: card.id,
          kind,
          position: i,
          url,
        }),
      );
    if (card.metrikaUrl)
      add("Links", {
        id: `${card.id}:metrika0`,
        card_id: card.id,
        kind: "metrika",
        position: 0,
        url: card.metrikaUrl,
      });
    card.libraryLinks?.forEach(({ label, url }, i) =>
      add("Links", {
        id: `${card.id}:library${i}`,
        card_id: card.id,
        kind: "library",
        position: i,
        label,
        url,
      }),
    );
    card.tags.forEach((id, i) =>
      add("CardTags", { card_id: card.id, tag_id: id, position: i }),
    );
    card.executors.forEach((id, i) =>
      add("CardPeople", { card_id: card.id, person_id: id, position: i }),
    );
    if (card.preview)
      add("Previews", {
        id: card.id,
        card_id: card.id,
        storage_key: card.preview,
      });
  }
  state.topics.forEach((t, i) => add("Topics", { ...t, position: i }));
  state.tags.forEach((t) => add("Tags", t));
  state.people.forEach((p) =>
    add("People", {
      id: p.id,
      display_name: p.name,
      responsible_selectable: p.responsible,
      executor_selectable: p.executor,
    }),
  );
  for (const [key, value] of Object.entries({
    schema_version: "polka-local-1",
    workbook_revision: String(state.revision),
  }))
    add("Meta", { key, value });
  return Buffer.from(await book.xlsx.writeBuffer());
}

export async function decode(buffer) {
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(buffer);
  const rows = {};
  for (const [name, keys] of Object.entries(columns)) {
    const sheet = book.getWorksheet(name);
    if (
      !sheet ||
      keys.some((key, i) => {
        const header = sheet.getRow(1).getCell(i + 1).value;
        return (
          header !== key &&
          !(name === "Links" && key === "label" && header === null)
        );
      })
    )
      throw problem(
        `Неверная структура листа ${name}. Книга не изменена.`,
        503,
      );
    rows[name] = [];
    sheet.eachRow((row, index) => {
      if (index === 1) return;
      const value = Object.fromEntries(
        keys.map((key, i) => {
          const v = row.getCell(i + 1).value;
          if (v !== null && !["string", "number", "boolean"].includes(typeof v))
            throw problem(
              `Недопустимая ячейка: ${name}, строка ${index}.`,
              503,
            );
          return [key, v ?? ""];
        }),
      );
      rows[name].push(value);
    });
  }
  if (
    rows.Meta.find((m) => m.key === "schema_version")?.value !== "polka-local-1"
  )
    throw problem("Версия Excel-книги не поддерживается.", 503);
  const chunks = new Map();
  for (const chunk of rows.TextChunks) {
    const key = `${chunk.owner_sheet}|${chunk.owner_id}|${chunk.field}`;
    if (!chunks.has(key)) chunks.set(key, []);
    chunks.get(key).push(chunk);
  }
  for (const [name, records] of Object.entries(rows))
    for (const row of records)
      for (const key of Object.keys(row)) {
        const parts = chunks.get(`${name}|${row.id}|${key}`);
        if (parts) {
          parts.sort((a, b) => a.part_index - b.part_index);
          if (row[key] || parts.some((p, i) => p.part_index !== i))
            throw problem("Повреждены части текста Excel-книги.", 503);
          row[key] = parts.map((p) => p.value).join("");
        }
      }
  const state = {
    revision: Number(
      rows.Meta.find((m) => m.key === "workbook_revision")?.value,
    ),
    cards: [],
    topics: rows.Topics.sort((a, b) => a.position - b.position).map((t) => ({
      id: t.id,
      name: t.name,
    })),
    tags: rows.Tags.map((t) => ({
      id: t.id,
      name: t.name,
      selectable: t.selectable === true,
    })),
    people: rows.People.map((p) => ({
      id: p.id,
      name: p.display_name,
      responsible: p.responsible_selectable === true,
      executor: p.executor_selectable === true,
    })),
  };
  state.cards = rows.Cards.map((row) => {
    const c = {
      id: row.id,
      ...Object.fromEntries(
        Object.entries(fields).map(([field, column]) => [field, row[column]]),
      ),
    };
    const related = (sheet) =>
      rows[sheet]
        .filter((r) => r.card_id === c.id)
        .sort((a, b) => a.position - b.position);
    const links = related("Links");
    return {
      ...c,
      version: Number(c.version),
      order: Number(c.order),
      variants: related("Variants").map((v) => ({
        label: v.label,
        tilda: v.tilda_url,
        published: v.published_url,
      })),
      tz: links.filter((l) => l.kind === "tz").map((l) => l.url),
      figma: links.filter((l) => l.kind === "figma").map((l) => l.url),
      metrikaUrl: links.find((l) => l.kind === "metrika")?.url ?? "",
      libraryLinks: links
        .filter((l) => l.kind === "library")
        .map(({ label, url }) => ({ label, url })),
      executors: related("CardPeople").map((p) => p.person_id),
      tags: related("CardTags").map((t) => t.tag_id),
      preview: related("Previews")[0]?.storage_key || "",
    };
  });
  if (
    !Number.isSafeInteger(state.revision) ||
    new Set(state.cards.map((c) => c.id)).size !== state.cards.length
  )
    throw problem("Повреждены служебные данные книги.", 503);
  return state;
}

export function validate(card, state, previous) {
  for (const key of Object.keys(fields))
    if (!["version", "order"].includes(key) && typeof card[key] !== "string")
      throw problem(`Неверное поле: ${key}`);
  if (card.status && !STATUSES.includes(card.status))
    throw problem("Выберите статус из списка.");
  if (card.type && !["Проект", "Продукт"].includes(card.type))
    throw problem("Выберите тип из списка.");
  if (card.topic && !state.topics.some((t) => t.id === card.topic))
    throw problem("Тематика больше недоступна. Выберите другую.");
  if (
    card.responsible &&
    !state.people.some(
      (p) =>
        p.id === card.responsible &&
        (p.responsible || previous?.responsible === p.id),
    )
  )
    throw problem("Ответственный недоступен для выбора.");
  for (const field of ["started", "changed"])
    if (card[field]) {
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(card[field]) ||
        new Date(`${card[field]}T12:00:00Z`).toISOString().slice(0, 10) !==
          card[field]
      )
        throw problem("Укажите корректную дату.");
    }
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Moscow",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  if (card.changed && card.changed > today)
    throw problem(
      "Укажите сегодняшнюю или прошедшую дату последних изменений.",
    );
  for (const name of ["tags", "executors", "tz", "figma"])
    if (
      !Array.isArray(card[name]) ||
      card[name].some((v) => typeof v !== "string") ||
      (new Set(card[name]).size !== card[name].length &&
        ["tags", "executors"].includes(name))
    )
      throw problem(`Некорректный список: ${name}`);
  if (
    card.tags.some(
      (id) =>
        !state.tags.some(
          (t) => t.id === id && (t.selectable || previous?.tags.includes(id)),
        ),
    )
  )
    throw problem("Тег больше недоступен для нового выбора.");
  if (
    card.executors.some(
      (id) =>
        !state.people.some(
          (p) =>
            p.id === id && (p.executor || previous?.executors.includes(id)),
        ),
    )
  )
    throw problem("Исполнитель недоступен для выбора.");
  if (
    !Array.isArray(card.variants) ||
    card.variants.length > 2 ||
    card.variants.some(
      (v) =>
        !v ||
        ["label", "tilda", "published"].some((k) => typeof v[k] !== "string"),
    )
  )
    throw problem("Допускаются две страницы одного проекта.");
  if (typeof card.metrikaUrl !== "string")
    throw problem("Укажите корректный адрес Яндекс Метрики.");
  if (
    !Array.isArray(card.libraryLinks) ||
    card.libraryLinks.some(
      (link) =>
        !link ||
        typeof link.label !== "string" ||
        !link.label.trim() ||
        typeof link.url !== "string" ||
        !link.url.trim(),
    )
  )
    throw problem("Укажите название и адрес каждой механики.");
  const newUrls = [
    card.metrikaUrl,
    ...card.libraryLinks.map((link) => link.url),
  ];
  if (newUrls.some((url) => url && !/^https?:\/\/[^/\s\\][^\s\\]*$/i.test(url)))
    throw problem("Укажите полный адрес с http:// или https://.");
  const urls = [
    card.repository,
    ...newUrls,
    ...card.tz,
    ...card.figma,
    ...card.variants.flatMap((v) => [v.tilda, v.published]),
  ];
  for (const url of urls.filter(Boolean)) {
    try {
      if (!["http:", "https:"].includes(new URL(url).protocol)) throw Error();
    } catch {
      throw problem("Укажите полный адрес с http:// или https://.");
    }
  }
  const ids = new Set();
  for (const variant of card.variants)
    if (variant.tilda) {
      const id = pageId(variant.tilda);
      if (!id)
        throw problem(
          "Не удалось распознать конкретную страницу Tilda. Укажите ссылку с pageid; адрес проекта или папки не подходит.",
        );
      if (ids.has(id))
        throw problem(
          "Ссылка на одну страницу Tilda повторяется в двух вариантах.",
        );
      ids.add(id);
      const duplicate = state.cards.find(
        (c) =>
          c.id !== card.id && c.variants.some((v) => pageId(v.tilda) === id),
      );
      if (duplicate)
        throw problem(
          duplicate.deletedAt
            ? "Эта страница Tilda находится в корзине. Можно восстановить существующую карточку."
            : "Эта страница Tilda уже есть в каталоге.",
          409,
          { code: "duplicate", cardId: duplicate.id },
        );
    }
}

export async function createStore(directory) {
  directory = resolve(directory);
  await mkdir(directory, { recursive: true });
  const file = join(directory, "polka.xlsx");
  const lockFile = join(directory, "writer.lock");
  let lock;
  try {
    lock = await open(lockFile, "wx");
    await lock.writeFile(String(process.pid));
  } catch {
    throw problem(
      "Хранилище уже открыто другим процессом. Закройте второй сервер. После аварии проверьте процесс из data/writer.lock.",
      503,
    );
  }
  const onExit = () => {
    try {
      if (readFileSync(lockFile, "utf8") === String(process.pid))
        unlinkSync(lockFile);
    } catch {
      /* Already closed. */
    }
  };
  process.once("exit", onExit);
  let fingerprint;
  let queue = Promise.resolve();
  async function persist(state) {
    const bytes = await encode(state);
    await decode(bytes);
    const temp = join(directory, `.${randomUUID()}.xlsx`);
    await writeFile(temp, bytes, { flag: "wx" });
    try {
      if (fingerprint)
        await copyFile(file, join(directory, "polka.previous.xlsx"));
      await rename(temp, file);
      fingerprint = hash(bytes);
    } finally {
      await unlink(temp).catch(() => {});
    }
  }
  try {
    try {
      const bytes = await readFile(file);
      await decode(bytes);
      fingerprint = hash(bytes);
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      await persist({
        cards: [],
        topics: TOPICS.map((name) => ({ id: randomUUID(), name })),
        tags: TAGS.map((name) => ({
          id: randomUUID(),
          name,
          selectable: true,
        })),
        people: [],
        revision: 0,
      });
    }
  } catch (error) {
    process.removeListener("exit", onExit);
    await lock.close();
    await unlink(lockFile);
    throw error;
  }
  async function read() {
    const bytes = await readFile(file);
    if (hash(bytes) !== fingerprint)
      throw problem(
        "Рабочую книгу изменили вне «Полки». Запись остановлена. Сохраните внешнюю копию и перезапустите сервер после проверки книги.",
        503,
      );
    return decode(bytes);
  }
  return {
    read,
    mutate(operation) {
      const result = queue.then(async () => {
        const state = await read();
        const value = await operation(state);
        state.revision++;
        await persist(state);
        return { state, value };
      });
      queue = result.catch(() => {});
      return result;
    },
    async close() {
      await queue;
      process.removeListener("exit", onExit);
      await lock.close();
      await unlink(lockFile).catch(() => {});
    },
  };
}
