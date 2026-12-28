import test from "node:test";
import assert from "node:assert/strict";
import {
  grandPrix,
  grandPrixPage,
  gpWeather,
  raceQuery,
  challengeQuery,
} from "../worker/grand-prix.js";
import { enhancePage } from "../worker/reading-guide.js";
const manual = "20,31,50,1000,2,90";
const params = (weather) =>
  new URLSearchParams("track=monza&entry=2025&entry=2026&weather=" + weather);
test("weather accepts bounded LapSim values and rejects malformed inputs", () => {
  for (const v of [
    "mild",
    "hot",
    "cool",
    manual,
    "-5,5,0,760,0,0",
    "45,65,100,1040,15,359",
  ])
    assert.equal(gpWeather(v), v);
  for (const v of [
    null,
    "constructor",
    "1,2",
    "20,31,50,1000,2,360",
    "20,31,50,1000,16,90",
    "20,31,101,1000,2,90",
    "20,31,50,1000,2,<script>",
  ])
    assert.equal(gpWeather(v), "mild");
});
test("race, challenge and LapSim links retain manual weather and computed times", () => {
  const race = grandPrix(params(manual));
  const times = (r) => r.rows.map((x) => x.total);
  for (const q of [raceQuery(race), challengeQuery(race)]) {
    assert.equal(q.get("weather"), manual);
    assert.deepEqual(times(grandPrix(q)), times(race));
  }
  assert.deepEqual(
    times(grandPrix(params("25,35,50,1013,0,0"))),
    times(grandPrix(params("mild"))),
  );
  assert.notDeepEqual(
    times(race),
    times(grandPrix(params("20,31,50,1000,0,90"))),
  );
  const html = grandPrixPage(params(manual), "en", race);
  assert.ok(html.includes("&amp;weather=" + manual + "#compare"));
  assert.ok(html.includes('value="' + manual + '" selected'));
  const page = enhancePage(
    "<head></head><body><main>" + html + "</main></body>",
    "/grand-prix",
    "en",
  );
  assert.match(page, /"poles":\{"2025":78\.792/);
});
test("scripts are scoped to supported pages and parse in both languages", () => {
  const shell = "<head></head><body><main><h1>Test</h1></main></body>";
  for (const lang of ["ko", "en"]) {
    for (const route of [
      "simulation",
      "garage",
      "grand-prix",
      "strategy",
      "setup",
      "bop",
      "ai",
    ]) {
      const html = enhancePage(shell, "/" + route, lang);
      const scripts = [...html.matchAll(/<script>(.*?)<\/script>/gs)].filter(
        ([, s]) => s.includes("kb-question-v1"),
      );
      assert.equal(scripts.length, 1);
      new Function(scripts[0][1]);
      if (route !== "ai") assert.match(html, /class="kb-term"/);
    }
    assert.doesNotMatch(enhancePage(shell, "/", lang), /kb-question-v1/);
  }
});
