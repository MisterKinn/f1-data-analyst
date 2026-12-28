import { test } from "node:test";
import assert from "node:assert/strict";
import {
  grandPrix,
  grandPrixPage,
  raceQuery,
  splitGap,
} from "../worker/grand-prix.js";
import { archive } from "../worker/gp-replay-data.js";
import { readFileSync } from "node:fs";
import { duel } from "../worker/grid.js";
const run = (q) => grandPrix(new URLSearchParams(q));
test("all 15 qualifying replays preserve the actual lap and split gap", () => {
  const { laps } = JSON.parse(
    readFileSync(
      new URL(
        "../scripts/sim/data/f1-pole-tel-2023-2024.json",
        import.meta.url,
      ),
    ),
  );
  assert.equal(Object.keys(archive).length, 15);
  for (const track of Object.keys(archive)) {
    const race = run({ preset: "archive", track, laps: "10", weather: "hot" });
    assert.equal(race.count, 1);
    assert.equal(race.track, track);
    for (const row of race.rows) {
      assert.equal(row.lap, Math.round(laps[track][row.id].lap * 1000));
      assert.equal(row.times.length, race.x.length + 1);
      assert.equal(row.times[0], 0);
      assert.ok(row.times.every((ms, i, a) => !i || ms > a[i - 1]));
    }
    assert.deepEqual(grandPrix(raceQuery(race)), race);
    assert.equal(
      splitGap(race).reduce((a, b) => a + b),
      race.rows[1].lap - race.rows[0].lap,
    );
  }
});
test("rematches preserve the lineup and weather, and links strip unknown inputs", () => {
  const race = run(
    "track=monza&entry=wec-lmh&entry=2026&laps=5&weather=hot&debug=1",
  );
  assert.deepEqual(grandPrix(raceQuery(race)), race);
  const query = raceQuery(race, "suzuka", race.track);
  assert.equal(query.has("debug"), false);
  const next = grandPrix(query);
  assert.equal(next.track, "suzuka");
  assert.equal(next.weather, "hot");
  assert.equal(next.count, 5);
  assert.equal(
    splitGap(next).reduce((a, b) => a + b),
    next.rows[1].lap - next.rows[0].lap,
  );
  const html = grandPrixPage(query, "en");
  assert.match(html, /gp-change"><span>/);
  assert.match(html, /Where the gap opened/);
  assert.match(html, /Copy race link/);
  const replay = grandPrixPage(
    new URLSearchParams("preset=archive&track=__proto__&from=<script>"),
    "ko",
  );
  assert.match(replay, /2023 · SAI/);
  assert.doesNotMatch(
    replay,
    /name="weather"|name="entry"|id="column">undefined|from=<script>/,
  );
});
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
