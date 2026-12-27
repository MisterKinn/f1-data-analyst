import { test } from "node:test";
import assert from "node:assert/strict";
import { garageRun, garagePage, points } from "../worker/garage.js";

test("timing trace and section sums match the model lap and round results", () => {
  const a = garageRun();
  for (const [i, row] of a.times.entries()) {
    assert.equal(a.x.length + 1, row.length);
    assert.ok(row.every((v, i) => (i === 0 ? v === 0 : v > row[i - 1])));
    assert.equal(Math.round(row.at(-1) * 1000), a.rounds[0].lapsMs[i]);
  }
  assert.ok(
    Math.abs(
      a.split.reduce((a, b) => a + b) - (a.times[0].at(-1) - a.times[1].at(-1)),
    ) < 1e-8,
  );
  assert.equal(
    a.totals.reduce((a, b) => a + b),
    60,
  );
  assert.deepEqual(points([15, 14, 14]), [4, 8, 8]);
  assert.deepEqual(points([1, 2, 2]), [10, 5, 5]);
});
test("each sensitivity repeats a one-variable lap without altering the rival", () => {
  const a = garageRun();
  Object.keys(a.input).forEach((key, i) => {
    const { gap, delta } = a.changes[i];
    const b = garageRun({ [key]: a.input[key] + delta });
    assert.equal(b.times[0].at(-1) - a.times[0].at(-1), gap);
    assert.notEqual(gap, 0);
    assert.deepEqual(a.times[1], b.times[1]);
  });
});
test("bounds, duplicate entries and untrusted URL values", () => {
  const a = garageRun({
    track: "suzuka",
    r2: "suzuka",
    third: "2025",
    hp: 900,
    mass: 700,
    drag: "Infinity",
    down: "-1",
  });
  assert.equal(new Set(a.rounds.map((r) => r.id)).size, 3);
  assert.notEqual(a.vs, a.third);
  assert.deepEqual(
    a.changes.map((r) => r.delta),
    [-10, 10, -0.05, 0.2],
  );
  const html = garagePage(
    { track: "</script>", vs: "constructor", hp: "<img onerror>" },
    "en",
  );
  assert.doesNotMatch(html, /onerror/);
  assert.match(html, /Virtual championship/);
  new Function(html.match(/<script>(.*?)<\/script>/s)[1]);
});
