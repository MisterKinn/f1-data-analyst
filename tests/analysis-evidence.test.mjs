import test from "node:test";
import assert from "node:assert/strict";
import { lapsimCall } from "../worker/lapsim/tool.js";
import { runTools } from "../worker/run-tools.js";

async function answer(args) {
  const reply = await lapsimCall("lapsim_simulate", args);
  assert.equal(reply.isError, false);
  return JSON.parse(reply.content[0].text);
}

test("connector distinguishes corrected times, fit errors and estimates", async () => {
  for (const car of ["2025", "wec-lmh"]) {
    const r = await answer({ track: "monza", car });
    assert.match(r.model, /estimate/);
    assert.ok(Number.isFinite(r.real_lap.fit_error_s));
    assert.ok(r.uncertainty.holdout_error_pct > 0);
    assert.ok(r.real_lap.driver_number || r.real_lap.car_number);
    assert.ok(r.result.lap_seconds > 0);
  }
});

test("connector keeps projections and unknown tracks out of measured results", async () => {
  const future = await answer({ track: "monza", car: "2027" });
  assert.ok(future.projection.rules);
  assert.equal(future.real_lap, undefined);
  const missing = await answer({ track: "unknown-zzzz" });
  assert.equal(missing.status, "track_not_found");
  assert.equal(missing.result, undefined);
});

test("AI question carries only the current lap's evidence in either language", () => {
  for (const lang of ["ko", "en"]) {
    const nodes = [];
    const createElement = () => {
      const node = {
        dataset: {},
        isConnected: true,
        append() {},
        after() {},
        prepend() {},
        setAttribute() {},
        replaceChildren() {},
        before() {},
      };
      nodes.push(node);
      return node;
    };
    const select = {
      value: "monza",
      selectedOptions: [{ textContent: "Monza" }],
    };
    let redraw, text;
    const document = {
      createElement,
      querySelectorAll: () => [],
      querySelector: (s) =>
        s.includes("name=track") ? select : createElement(),
      addEventListener(name, fn) {
        if (name === "kb-results") redraw = fn;
      },
    };
    const win = {
      kbResult: {
        rows: [{ car: "2025", lap: 78.792 }],
        car: "2025",
        rivals: [],
        reference: 78.792,
        corrected: true,
      },
    };
    const html = runTools("<head></head><body></body>", "simulation", lang);
    const script = html.match(/<script>(.*?)<\/script>/s)[1];
    const execute = new Function(
      "window",
      "document",
      "location",
      "sessionStorage",
      "queueMicrotask",
      script,
    );
    execute(
      win,
      document,
      { origin: "https://test", assign() {} },
      {
        setItem(key, value) {
          if (key === "kb-question-v1") text = value;
        },
      },
      (fn) => fn(),
    );
    const ask = () =>
      nodes
        .findLast((n) => /분석 질문|Prepare an AI/.test(n.textContent))
        .onclick();
    ask();
    assert.match(text, /독립 예측|independent prediction/);
    assert.match(text, /RMS.*n=/);
    assert.match(text, /출처|sources/);
    win.kbResult = {
      rows: [{ car: "2027", lap: 80 }],
      car: "2027",
      rivals: [],
    };
    redraw();
    ask();
    assert.match(text, /실측 기록이 없습니다|No matching recorded lap/);
    assert.doesNotMatch(text, /78\.792|RMS|independent prediction|독립 예측/);
  }
});
