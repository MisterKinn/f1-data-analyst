import { test } from "node:test";
import assert from "node:assert/strict";
import {
  grandPrix,
  grandPrixPage,
  raceQuery,
  challengeQuery,
} from "../worker/grand-prix.js";
import { roundIds, standings } from "../worker/gp-series.js";
import { gapTrace } from "../worker/gp-trace.js";
const grid = "track=monza&entry=custom&entry=base2019";
const run = (s) => grandPrix(new URLSearchParams(grid + s));
test("KR-01 starts from an isolated reference and shares its design", () => {
  const stock = run("&power=0&light=0&aero=2");
  assert.deepEqual(stock.rows[0].times, stock.rows[1].times);
  const race = run("&power=4&light=2&aero=0");
  const ref = race.rows.find((r) => r.id === "base2019");
  assert.deepEqual(ref.times, stock.rows[0].times);
  assert.notEqual(race.rows[0].total, race.rows[1].total);
  for (const query of [raceQuery(race), challengeQuery(race)]) {
    assert.deepEqual(grandPrix(query).rows, race.rows);
    assert.deepEqual(grandPrix(query).design, [4, 2, 0]);
  }
  for (const s of [
    "&power=-1",
    "&aero=5",
    "&light=1.5",
    "&power=4&light=3&aero=0",
    "&entry=custom",
    "&entry=2025&entry=2026&entry=2027&entry=wec-lmh&entry=wec-lmdh",
  ])
    assert.equal(run(s), null);
});
test("three unique rounds, equal times get equal points", () => {
  for (const start of [
    "monza",
    "monte-carlo",
    "spa-francorchamps",
    "silverstone",
  ]) {
    const ids = roundIds(start);
    assert.equal(ids[0], start);
    assert.equal(new Set(ids).size, 3);
  }
  const rows = [
    { id: "a", total: 1 },
    { id: "b", total: 1 },
    { id: "c", total: 2 },
  ];
  assert.deepEqual(
    standings([{ rows }, { rows }, { rows }]).map((r) => r.total),
    [75, 75, 45],
  );
});
test("season is opt-in and excluded from archived races and challenges", () => {
  const page = (s) =>
    grandPrixPage(new URLSearchParams(grid + s), "en").split("<script")[0];
  for (const s of [
    "",
    "&season=invalid",
    "&season=monza&challenge=1",
    "&season=monza&preset=archive",
  ])
    assert.doesNotMatch(page(s), /id="cup"/);
  const cup = page("&season=monza");
  assert.match(cup, /id="cup"/);
  assert.match(cup, /track=monte-carlo.*season=monza/);
  assert.doesNotMatch(cup, /[가-힣]/);
});
test("crossing time is interpolated, noise ignored, chart samples bounded", () => {
  const a = { times: [0, 110, 190, 300], lap: 300 },
    b = { times: [0, 80, 220, 320], lap: 320 };
  const trace = gapTrace(a, b, 1);
  assert.equal(trace.passes[0].time, 150);
  assert.equal(trace.passes[0].leader, a);
  assert.equal(gapTrace(a, a, 3).passes.length, 0);
  assert.equal(
    gapTrace(a, { times: [0, 80, 195, 270], lap: 270 }, 1).passes.length,
    0,
  );
  const long = gapTrace(a, b, 1000);
  assert.ok(long.samples.length <= 501);
  assert.deepEqual(long.samples.at(-1), [500, 20000]);
});
