import { test } from "node:test";
import assert from "node:assert/strict";
import { grandPrix, grandPrixPage } from "../worker/grand-prix.js";
import { duel } from "../worker/grid.js";
const run = (q) => grandPrix(new URLSearchParams(q));
test("both home entries lead to one race with the requested lineup", () => {
  const home = duel("ko", "");
  assert.match(home, /href="\/grand-prix"/);
  assert.match(home, /href="\/grand-prix\?preset=eras"/);
  const race = run("preset=eras&track=monza&laps=5&weather=hot");
  assert.deepEqual(race.rows.map((r) => r.id).sort(), [
    "2025",
    "2026",
    "base2019",
  ]);
  assert.equal(race.airTempC, 34);
  assert.equal(race.track, "monza");
  assert.equal(race.count, 5);
  const cold = run("preset=eras&track=monza&weather=cool");
  assert.notEqual(race.rows[0].lap, cold.rows[0].lap);
});
test("six-car race uses continuous traces and ranks on whole milliseconds", () => {
  const race = run(
    "entry=2025&entry=2026&entry=base2019&entry=wec-lmh&entry=wec-lmdh&entry=2027&laps=10",
  );
  assert.equal(race.rows.length, 6);
  for (const [i, r] of race.rows.entries()) {
    assert.equal(r.lap * 10, r.total);
    assert.equal(r.times[0], 0);
    assert.equal(r.times.at(-1), r.lap);
    assert.equal(r.times.length, race.x.length + 1);
    assert.equal(race.x.length, race.y.length);
    assert.ok(
      r.times.every((v, j, a) => Number.isFinite(v) && (!j || v >= a[j - 1])),
    );
    if (i) assert.ok(r.total >= race.rows[i - 1].total);
  }
});
test("invalid cars and duplicates are rejected and options are bounded", () => {
  for (const q of [
    "entry=2025",
    "entry=2025&entry=2025",
    "entry=2026&entry=__proto__",
  ])
    assert.equal(run(q), null);
  const race = run("weather=constructor&track=__proto__&laps=-2");
  assert.equal(race.track, "spa-francorchamps");
  assert.equal(race.weather, "mild");
  assert.equal(race.count, 3);
  assert.equal(race.rows.length, 4);
  const html = grandPrixPage(
    new URLSearchParams("entry=2025&entry=2026"),
    "en",
  );
  assert.match(html, /Your virtual Grand Prix/);
  assert.doesNotThrow(
    () => new Function(html.match(/<script>(.*)<\/script>/s)[1]),
  );
});
