import { test } from "node:test";
import assert from "node:assert/strict";
import { garageRun, garagePage, points } from "../worker/garage.js";
import { runInNewContext } from "node:vm";

test("ghost playback pauses while hidden, resumes from the same time and tolerates a collapsed canvas", () => {
  const html = garagePage({}, "en");
  const listeners = {}, nodes = {}, frames = new Map();
  const context = new Proxy({}, { get: () => () => {} });
  const canvas = { clientWidth: 400, clientHeight: 300, getContext: () => context };
  const document = {
    hidden: false,
    addEventListener: (event, fn) => { listeners[event] = fn; },
    createElement: tag => tag === "canvas" ? { getContext: () => context } : {},
    querySelector: s => nodes[s.slice(8)] ??= { closest: () => ({ append() {} }) },
  };
  nodes.canvas = canvas;
  nodes["#garage-data"] = { textContent: html.match(/id="garage-data">(.+?)<\/script>/s)[1] };
  nodes["#rate"] = { value: "1" };
  let resize, now = 0, id = 0;
  runInNewContext(html.match(/<script>(.*?)<\/script>/s)[1], {
    document, devicePixelRatio: 1, performance: { now: () => now },
    ResizeObserver: class { constructor(fn) { resize = fn; } observe() {} },
    requestAnimationFrame: fn => { frames.set(++id, fn); return id; },
    cancelAnimationFrame: key => frames.delete(key),
  });
  const step = () => {
    const fn = frames.get(id);
    frames.delete(id);
    fn(now += 1000);
  };
  nodes["#play"].onclick();
  step();
  document.hidden = true;
  listeners.visibilitychange();
  assert.equal(frames.size, 0);
  assert.match(nodes["#elapsed"].textContent, /^1\.0 /);
  now += 120000;
  document.hidden = false;
  listeners.visibilitychange();
  assert.equal(frames.size, 0);
  nodes["#play"].onclick();
  step();
  assert.match(nodes["#elapsed"].textContent, /^2\.0 /);
  canvas.clientWidth = 0;
  resize();
  assert.equal(canvas.width, 400);
  nodes["#reset"].onclick();
  assert.equal(frames.size, 0);
  assert.equal(nodes["#leader"].textContent, "Start");
});

test("garage fragments isolate language, opponents, tracks and car parameters", () => {
  const original = garagePage({}, "ko");
  assert.equal(garagePage({ hp: "680.1", extra: "ignored" }, "ko"), original);
  assert.notEqual(garagePage({}, "en"), original);
  for (const q of [{ hp: 820 }, { mass: 810 }, { drag: 1.55 }, { down: 8 },
    { track: "suzuka" }, { r2: "spa-francorchamps" }, { r3: "silverstone" },
    { vs: "2026" }, { third: "2027" }]) {
    assert.notEqual(garagePage(q, "ko"), original, JSON.stringify(q));
  }
  assert.equal(garagePage({}, "ko"), original);
});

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
