import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { once } from "node:events";
import ExcelJS from "exceljs";
import { createStore, encode, decode } from "./store.mjs";
import { polkaApi } from "./plugin.mjs";

function blank() {
  return {
    id: "",
    version: 0,
    title: "",
    type: "",
    status: "",
    topic: "",
    customer: "",
    responsible: "",
    executors: [],
    started: "",
    startedRaw: "",
    taskLog: "",
    changed: "",
    changedRaw: "",
    changeDescription: "",
    repository: "",
    metrikaUrl: "",
    libraryLinks: [],
    variants: [{ label: "", tilda: "", published: "" }],
    tz: [],
    figma: [],
    tags: [],
    preview: "",
    createdAt: "",
    editedAt: "",
    deletedAt: "",
    order: 0,
  };
}
test("XLSX preserves Unicode, formula-like text, long fields, links and empty values", async () => {
  const long = "=Не формула 😀\n".repeat(3000);
  const c = {
    ...blank(),
    id: "card",
    version: 1,
    title: long,
    taskLog: "=SUM(A1:A9)",
    order: 1,
  };
  const state = { revision: 1, cards: [c], topics: [], tags: [], people: [] };
  assert.deepEqual(await decode(await encode(state)), state);
});
test("legacy Links headers and new link pairs round trip through XLSX", async () => {
  const c = {
    ...blank(),
    id: "card",
    version: 1,
    order: 1,
    tz: ["https://example.test/tz"],
  };
  const state = { revision: 1, cards: [c], topics: [], tags: [], people: [] };
  const oldBook = new ExcelJS.Workbook();
  await oldBook.xlsx.load(await encode(state));
  oldBook.getWorksheet("Links").getRow(1).getCell(6).value = null;
  assert.deepEqual(await decode(await oldBook.xlsx.writeBuffer()), state);
  c.metrikaUrl = "https://example.test/metric?counter=1";
  c.libraryLinks = [
    { label: "=Название", url: "https://example.test/transition#round" },
    {
      label: "Анимация".repeat(2000),
      url: "http://example.test/animation#hover",
    },
  ];
  const bytes = await encode(state);
  const book = new ExcelJS.Workbook();
  await book.xlsx.load(bytes);
  assert.equal(book.getWorksheet("Links").getRow(1).getCell(6).value, "label");
  assert.deepEqual(await decode(bytes), state);
});
test("single writer, serial queue, failed mutation and external modification protection", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "polka-store-test-"));
  const store = await createStore(dir);
  t.after(async () => {
    await store.close();
    await rm(dir, { recursive: true, force: true });
  });
  await assert.rejects(createStore(dir), /уже открыто/);
  const initial = await readFile(join(dir, "polka.xlsx"));
  await assert.rejects(
    store.mutate((state) => {
      state.tags = [];
      throw Error("failure");
    }),
    /failure/,
  );
  assert.deepEqual(await readFile(join(dir, "polka.xlsx")), initial);
  await Promise.all(Array.from({ length: 8 }, () => store.mutate(() => {})));
  assert.equal((await store.read()).revision, 8);
  assert.equal(
    (await decode(await readFile(join(dir, "polka.previous.xlsx")))).revision,
    7,
  );
  const bytes = await readFile(join(dir, "polka.xlsx"));
  await writeFile(
    join(dir, "polka.xlsx"),
    Buffer.concat([bytes, Buffer.from("external")]),
  );
  await assert.rejects(
    store.mutate(() => {}),
    /вне «Полки»/,
  );
});
test("local API: optional fields, conflicts, Tilda duplicates, trash, dictionaries, dates and previews", async (t) => {
  const dir = await mkdtemp(join(tmpdir(), "polka-api-test-"));
  const old = process.env.POLKA_DATA_DIR;
  process.env.POLKA_DATA_DIR = dir;
  const server = createServer();
  await polkaApi().configureServer({
    httpServer: server,
    middlewares: {
      use(handler) {
        server.on("request", (req, res) =>
          handler(req, res, () => {
            res.statusCode = 404;
            res.end();
          }),
        );
      },
    },
  });
  if (old === undefined) delete process.env.POLKA_DATA_DIR;
  else process.env.POLKA_DATA_DIR = old;
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await rm(dir, { recursive: true, force: true });
  });
  const origin = `http://127.0.0.1:${server.address().port}`;
  const send = async (body, expected = 200) => {
    const r = await fetch(origin + "/api/command", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const result = await r.json();
    assert.equal(r.status, expected, JSON.stringify(result));
    return result;
  };
  const saved = await send({ action: "save", card: blank() });
  let c = saved.state.cards[0];
  assert.equal(c.title, "");
  assert.equal(c.status, "");
  assert.equal(c.variants[0].tilda, "");
  const modified = await send({
    action: "save",
    card: {
      ...c,
      title: "Проверка",
      variants: [
        {
          label: "RU",
          tilda: "https://tilda.cc/page/?pageid=123&x=1",
          published: "https://example.test/ru",
        },
        { label: "EN", tilda: "", published: "https://example.test/en" },
      ],
    },
  });
  await send(
    { action: "save", card: { ...c, title: "Устаревшее сохранение" } },
    409,
  );
  c = modified.state.cards[0];
  const snapshot = await readFile(join(dir, "polka.xlsx"));
  await send(
    {
      action: "save",
      card: {
        ...blank(),
        variants: [
          {
            label: "",
            tilda: "https://tilda.cc/page/?x=2&pageid=123",
            published: "",
          },
        ],
      },
    },
    409,
  );
  assert.deepEqual(await readFile(join(dir, "polka.xlsx")), snapshot);
  await send(
    {
      action: "save",
      card: {
        ...blank(),
        variants: [
          { label: "", tilda: "https://evil.test/?pageid=123", published: "" },
        ],
      },
    },
    400,
  );
  await send(
    {
      action: "save",
      card: {
        ...blank(),
        variants: [{ label: "", tilda: "", published: "javascript:alert(1)" }],
      },
    },
    400,
  );
  await send(
    { action: "save", card: { ...blank(), changed: "2999-01-01" } },
    400,
  );
  await send(
    { action: "save", card: { ...blank(), changed: "2026-02-30" } },
    400,
  );
  const metrikaUrl = "https://example.test/metrika?counter=19#summary";
  const libraryLinks = [
    { label: "Круглый переход", url: "https://example.test/transition#round" },
    { label: "Наведение", url: "http://example.test/hover#button" },
  ];
  const newLinks = await send({
    action: "save",
    card: { ...c, metrikaUrl, libraryLinks },
  });
  c = newLinks.state.cards.find((x) => x.id === c.id);
  assert.equal(c.metrikaUrl, metrikaUrl);
  assert.deepEqual(c.libraryLinks, libraryLinks);
  const {
    metrikaUrl: savedMetric,
    libraryLinks: savedLinks,
    ...oldClientCard
  } = c;
  const oldClientSave = await send({
    action: "save",
    card: { ...oldClientCard, title: "Обновление старым клиентом" },
  });
  c = oldClientSave.state.cards.find((x) => x.id === c.id);
  assert.equal(c.metrikaUrl, savedMetric);
  assert.deepEqual(c.libraryLinks, savedLinks);
  for (const patch of [
    { metrikaUrl: "https:example.test" },
    { metrikaUrl: 10 },
    { libraryLinks: [{ label: " ", url: metrikaUrl }] },
    { libraryLinks: [{ label: "Без адреса", url: "" }] },
    {
      libraryLinks: [{ label: "Некорректный URL", url: "javascript:alert(1)" }],
    },
  ]) {
    await send({ action: "save", card: { ...c, ...patch } }, 400);
  }
  const cleared = await send({
    action: "save",
    card: { ...c, metrikaUrl: "", libraryLinks: [] },
  });
  c = cleared.state.cards.find((x) => x.id === c.id);
  assert.equal(c.metrikaUrl, "");
  assert.deepEqual(c.libraryLinks, []);
  const futureStart = await send({
    action: "save",
    card: {
      ...blank(),
      started: "2999-01-01",
      changeDescription: "Только описание",
    },
  });
  assert.equal(
    futureStart.state.cards.find((x) => x.id === futureStart.value).started,
    "2999-01-01",
  );
  let result = await send({ action: "trash", id: c.id, version: c.version });
  c = result.state.cards.find((x) => x.id === c.id);
  await send(
    {
      action: "save",
      card: {
        ...blank(),
        variants: [
          {
            label: "",
            tilda: "https://tilda.cc/page/?pageid=123",
            published: "",
          },
        ],
      },
    },
    409,
  );
  const order = c.order;
  result = await send({ action: "restore", id: c.id, version: c.version });
  c = result.state.cards.find((x) => x.id === c.id);
  assert.equal(c.order, order);
  const tag = result.state.tags[0];
  result = await send({ action: "save", card: { ...c, tags: [tag.id] } });
  c = result.state.cards.find((x) => x.id === c.id);
  result = await send({
    action: "dictionary",
    kind: "tags",
    operation: "delete",
    id: tag.id,
    revision: result.state.revision,
  });
  result = await send({
    action: "save",
    card: { ...c, customer: "Правка после удаления тега" },
  });
  c = result.state.cards.find((x) => x.id === c.id);
  assert.deepEqual(c.tags, [tag.id]);
  await send({ action: "save", card: { ...blank(), tags: [tag.id] } }, 400);
  result = await send({
    action: "dictionary",
    kind: "tags",
    operation: "add",
    name: tag.name,
    revision: result.state.revision,
  });
  assert.equal(result.value, tag.id);
  assert.equal(result.state.tags.filter((x) => x.name === tag.name).length, 1);
  const topic = result.state.topics[0];
  result = await send({ action: "save", card: { ...c, topic: topic.id } });
  c = result.state.cards.find((x) => x.id === c.id);
  result = await send({
    action: "dictionary",
    kind: "topics",
    operation: "delete",
    id: topic.id,
    revision: result.state.revision,
  });
  const moved = result.state.cards.find((x) => x.id === c.id);
  assert.equal(moved.topic, "");
  assert.equal(moved.order, c.order);
  await send({ action: "save", card: { ...c, title: "Устаревшая тема" } }, 409);
  c = moved;
  await send(
    { action: "save", card: c, preview: "data:image/png;base64,MTIz" },
    400,
  );
  const png =
    "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScLbtAAAAABJRU5ErkJggg==";
  result = await send({ action: "save", card: c, preview: png });
  c = result.state.cards.find((x) => x.id === c.id);
  const image = await fetch(origin + c.preview);
  assert.equal(image.status, 200);
  assert.equal(image.headers.get("content-type"), "image/png");
  const foreign = await fetch(origin + "/api/command", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Origin: "https://foreign.test",
    },
    body: "{}",
  });
  assert.equal(foreign.status, 403);
  result = await send({ action: "trash", id: c.id, version: c.version });
  c = result.state.cards.find((x) => x.id === c.id);
  result = await send({ action: "purge", id: c.id, version: c.version });
  assert.equal(
    result.state.cards.some((x) => x.id === c.id),
    false,
  );
  const book = await decode(await readFile(join(dir, "polka.xlsx")));
  assert.deepEqual(book, result.state);
});
