import { test } from "node:test";
import assert from "node:assert/strict";
import { inflateSync } from "node:zlib";
import worker from "../worker/index.js";
import { grandPrix, challengeQuery } from "../worker/grand-prix.js";
import { usagePage, countUsage } from "../worker/usage.js";
import { featuredRaces } from "../worker/grid.js";
const origin = "https://example.org";
const get = (path) =>
  worker.fetch(
    new Request(origin + path, { headers: { "accept-language": "ko" } }),
    {},
    { waitUntil() {} },
  );
test("challenge metadata omits podium, prior track, tracking inputs and automatic finish", async () => {
  const url =
    "/grand-prix?challenge=1&from=monza&private=example&track=spa-francorchamps";
  const html = await (await get(url)).text();
  const head = html.split("</head>")[0];
  assert.match(
    head.slice(0, 3000),
    /og:image[^>]+race-card\.png[^>]+challenge=1/,
  );
  assert.doesNotMatch(head, /from=monza|private=example|2025 우승/);
  assert.match(head, /noindex/);
  assert.match(html, /data-pick=/);
  assert.match(html, /기록 읽는 법/);
  const race = grandPrix(new URLSearchParams());
  assert.equal(
    String(challengeQuery(race)),
    String(challengeQuery({ ...race, rows: [...race.rows].reverse() })),
  );
  const result = await (await get("/grand-prix?track=monza")).text();
  assert.match(result, /og:title[^>]+우승/);
  assert.match(result, /application\/ld\+json/);
});
test("social cards decode and use distinct pixels for results and invites", async () => {
  async function png(query) {
    const res = await get("/race-card.png?" + query);
    assert.equal(res.headers.get("content-type"), "image/png");
    const buf = Buffer.from(await res.arrayBuffer());
    assert.equal(buf.readUInt32BE(16), 1200);
    assert.equal(buf.readUInt32BE(20), 630);
    const raw = inflateSync(buf.subarray(41, 41 + buf.readUInt32BE(33)));
    assert.equal(raw.length, 630 * 3601);
    return raw;
  }
  const result = await png("preset=archive");
  const invite = await png("preset=archive&challenge=1");
  assert.ok(!result.equals(invite));
  for (const [track, car, vs] of featuredRaces)
    await png("mode=lap&" + new URLSearchParams({ track, car, vs }));
  const custom="track=monza&car=2025&vs=2026&vs2=wec-lmh&weather=20,31,50,1000,2,90";
  const head=(await (await get("/simulation?"+custom+"&private=example")).text()).split("</head>")[0];
  assert.match(head,/og:image[^>]+race-card\.png[^>]+vs2=wec-lmh[^>]+mode=lap/);
  assert.doesNotMatch(head,/private=example/);
  assert.ok(!(await png("mode=lap&"+custom)).equals(await png("mode=lap&track=monza&car=2025&vs=2026")));
  assert.equal(
    (await get("/race-card.png?mode=lap&track=invalid")).status,
    404,
  );
});
test("only aggregate counters are persisted and dashboard requires owner", async () => {
  let stored = {};
  const store = {
    atomic: (fn) => fn(store),
    get: async (key) =>
      stored[key] ? { json: async () => stored[key] } : null,
    put: async (key, data) => {
      stored[key] = JSON.parse(data);
    },
  };
  const env = { BUCKET: store };
  const send = (body, headers = {}) =>
    countUsage(
      new Request(origin + "/api/usage", {
        method: "POST",
        headers: { origin, "content-type": "application/json", ...headers },
        body: JSON.stringify(body),
      }),
      env,
    ).then((r) => r.status);
  const event = { event: "home", first: true };
  assert.equal(await send(event, { origin: "https://elsewhere.test" }), 403);
  assert.equal(await send(event, { "sec-gpc": "1" }), 403);
  assert.equal(await send({ ...event, event: "__proto__" }), 400);
  assert.equal(await send({ ...event, url: "x" }), 400);
  assert.equal(await send(event), 204);
  assert.equal(await send({ event: "pick", first: false }), 204);
  assert.deepEqual(Object.values(stored), [
    { home: 1, browsers: 1, total: 2, pick: 1 },
  ]);
  assert.equal((await get("/usage")).status, 404);
  assert.match(await (await usagePage(env)).text(), /브라우저 추정/);
  Object.values(stored)[0].total = 1000;
  assert.equal(await send(event), 429);
});
