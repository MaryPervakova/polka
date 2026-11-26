import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, readFile, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createServer } from "node:http";
import { once } from "node:events";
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
