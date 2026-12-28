import { test } from "node:test";
import assert from "node:assert/strict";
import {
  strategyPage,
  simulationPage,
  circuitFit,
  expandCircuit,
  lapsimScriptVersion,
} from "../worker/simulation.js";
import { firstViewState, viewBuildKey, canonJson } from "../worker/lapsim/view-keys.js";
import { duel, gridClient } from "../worker/grid.js";
import { staticAssetPaths, websiteRoute } from "../worker/website.js";
import { simulatorUiCss } from "../worker/simulator-ui.js";
import { setupPage } from "../worker/setup-page.js";
import { standingsRoute, sessionStandings } from "../worker/standings.js";

test("OpenF1 fallback never merges sessions or accepts duplicate positions", async () => {
  const race = {
    session_key: 42,
    meeting_key: 5,
    year: 2025,
    session_name: "Race",
    location: "Monza",
    date_end: "2025-09-01T15:00:00Z",
  };
  const table = Array.from({ length: 22 }, (_, i) => ({
    ...race,
    position_current: i + 1,
    points_current: 22 - i,
    driver_number: i + 1,
  }));
  const get = async (path) =>
    path === "sessions" ? [race] : path === "drivers" ? [] : table;
  const snapshot = await sessionStandings("drivers", 2025, get);
  assert.equal(snapshot.classification, "PROVISIONAL");
  assert.equal(snapshot.categories[0].rows[0].name, "#1");
  table[0].session_key++;
  await assert.rejects(
    sessionStandings("drivers", 2025, get),
    /Mixed sessions/,
  );
  table[0].session_key--;
  table[0].position_current = 2;
  await assert.rejects(sessionStandings("drivers", 2025, get), /Incomplete/);
});

test("StrategySim checks both pit windows, dry compounds and safe query values", () => {
  const html = (q) => strategyPage({ track: "monza", ...q }, "en");
  for (const args of [
    { stops: "2", p1: "24", p2: "20" },
    { p1: "1" },
    { p1: "15.5" },
    { c0: "HARD", c1: "HARD" },
    { p1: "<script>" },
  ]) {
    const page = html(args);
    assert.match(page, /role="alert"/);
    assert.doesNotMatch(page, /data-plan-share/);
    assert.doesNotMatch(page, /Your plan|<script>/);
  }
  const plan = html({
    stops: "2",
    p1: "15",
    p2: "37",
    c0: "SOFT",
    c1: "MEDIUM",
    c2: "HARD",
  });
  assert.match(plan, /Your plan/);
  assert.match(plan, /data-laps="53"/);
  assert.match(plan, /data-plan-share/);
  assert.match(plan, /data-min-laps>6</);
  assert.match(plan, /S 15<.*M 22<.*H 16</s);
  assert.match(html({ race: "2024" }), /2024 · Past race model/);
  assert.doesNotMatch(html({ race: "<svg onload=alert(1)>" }), /onload=/);
});
test("every offered strategy track has a usable reference and valid initial stints", () => {
  const options = strategyPage({}).split("</select>")[0];
  const tracks = [...options.matchAll(/option value="(.*?)"/g)].map(
    (m) => m[1],
  );
  assert.ok(tracks.length > 20);
  for (const track of tracks)
    assert.match(strategyPage({ track }, "en"), /Your plan/, track);
});
test("home pairs only matching qualifying laps with each car and labels the dataset", () => {
  const home = duel("ko", "");
  assert.deepEqual([...home.matchAll(/data-poles="([^"]+)"/g)].map(m=>m[1]),
    ["0,81.786","104.361,0","69.954,72.051","0,0"]);
  assert.match(home,/오늘의 모터스포츠 질문/);
  assert.match(home,/2025 \(23\).*2026 \(22\).*자료 반영일 2026-12-05/);
  assert.match(duel("en",""),/Today's motorsport question[\s\S]*Dataset snapshot/);
});
test("simulator details can shrink inside narrow grid panels", () => {
  assert.match(simulatorUiCss, /\.ls-panel>\.kb-sec-fold\{min-width:0/);
});
test("each home matchup has a public simulator fragment and a direct comparison link", async () => {
  const assets = staticAssetPaths().filter(path => path.startsWith("/assets/duel/"));
  assert.equal(assets.length, 8);
  for (const lang of ["ko", "en"]) {
    const links = [...duel(lang, "").matchAll(/href="([^"]+)" data-pair=[^>]+ data-preview="([^"]+)"/g)];
    assert.equal(links.length, 4);
    for (const [, href, path] of links) {
      const {searchParams, hash} = new URL(href, "https://test.invalid");
      const track = searchParams.get("track");
      assert.ok(searchParams.get("vs") && hash === "#compare");
      assert.equal(path, `/assets/duel/${lang}-${track}.txt`);
      assert.ok(assets.includes(path));
      const response = websiteRoute(new Request("https://test.invalid" + path));
      assert.match(response.headers.get("content-type"), /^text\/plain/);
      const html = await response.text();
      assert.ok(html.startsWith("<div data-ls-page"));
      assert.ok(html.includes(`value="${track}" selected`));
      assert.ok(html.includes("/assets/lapsim-client.js?v="));
      const json = id => JSON.parse(html.split('id="' + id + '">')[1].split("</script>")[0]);
      const data = expandCircuit(json("lapsim-data"));
      const { key, v } = json("duel-view");
      const state = { ...firstViewState(data, searchParams.get("car")),
        view: "compare", compareIds: [searchParams.get("vs")] };
      assert.ok(key === viewBuildKey(lapsimScriptVersion(), JSON.stringify(data)) + ":" + canonJson(state), path);
      assert.equal(v.cmpRows.length, 2);
      assert.ok(v.mapSvg && v.tel.len && v.cmpRows.every(r => r.lap > 0));
      assert.equal(v.mapArgs, undefined);
      assert.equal(v.tel.lanes, undefined);
      assert.equal(v.traceSvg.match(/class="ls-lane"/g)?.length, 1);
      assert.ok(v.traceSvg.includes("ls-line-0"));
      if (track === "le-mans") assert.deepEqual(v.cmpRows.map(r => +r.lap.toFixed(3)), [203.406, 202.505]);
    }
  }
  assert.equal(websiteRoute(new Request("https://test.invalid/assets/duel/ko-unknown.txt")), null);
});
test("the duel shortcuts use actual circuits and the client serializes", () => {
  const page = simulationPage({ track: "monza", car: "2027" }, "en");
  const tracks = page.match(/select name="track".*?<\/select>/s)[0];
  for (const [, id] of duel("en", "").matchAll(/track=([\w-]+)/g))
    assert.ok(tracks.includes('value="' + id + '"'), id);
  assert.doesNotMatch(
    page.match(/data-ls="brakes".*?<\/section>/s)[0],
    />undefined</,
  );
  assert.doesNotThrow(() => new Function("(" + gridClient.toString() + ")()"));
});
test("fit compares two distinct specs on every circuit with consistent signs", () => {
  for (const pair of [
    ["2026", "2026"],
    ["constructor", "2026"],
    ["2026", ""],
  ])
    assert.equal(circuitFit(...pair), null);
  for (const start of [-10, 1, 10000, NaN])
    assert.equal(circuitFit("2026", "2025", start), null);
  const ids = new Set(),
    first = circuitFit("2026", "2025");
  for (let start = 0; start < first.total; start += 10) {
    const batch = circuitFit("2026", "2025", start);
    for (const row of batch.rows) {
      assert.ok(
        row.lap > 0 && row.other > 0 && row.straight >= 0 && row.straight <= 1,
      );
      assert.equal(row.gain, (100 * (row.other - row.lap)) / row.other);
      ids.add(row.track);
    }
  }
  assert.equal(ids.size, first.total);
  const reverse = circuitFit("2025", "2026");
  assert.equal(first.rows[0].lap, reverse.rows[0].other);
  assert.equal(first.rows[0].other, reverse.rows[0].lap);
});
test("challenge hides the optimum until submission and checks the target", () => {
  const page = (q) =>
    strategyPage({ track: "monza", challenge: "1", ...q }, "en");
  assert.doesNotMatch(page({}), /Model optimum|Your plan|data-plan-share/);
  assert.match(page({ p1: "23", c0: "HARD", c1: "MEDIUM" }), /Goal reached/);
  assert.match(page({ p1: "8", c0: "SOFT", c1: "MEDIUM" }), /Try again/);
  assert.doesNotMatch(
    page({ p1: "1" }),
    /Goal reached|data-plan-share|Model optimum/,
  );
});
test("wet setup survives a GET, including both aero curves", () => {
  const page = setupPage({ wet: "1", track: "spa-francorchamps" }, "en");
  assert.match(page, /name="wet" value="1"/);
  assert.match(page, /id="su-wet" checked/);
  assert.equal((page.match(/data-pts=/g) || []).length, 2);
});
test("F1 falls back from a failed source and validates season and row count", async (t) => {
  const season = new Date().getUTCFullYear();
  let calls = 0;
  t.mock.method(globalThis, "fetch", async () =>
    ++calls === 1
      ? new Response("", { status: 502 })
      : Response.json({
          MRData: {
            total: "1",
            StandingsTable: {
              StandingsLists: [
                {
                  season,
                  round: 2,
                  DriverStandings: [
                    {
                      position: 1,
                      points: 12,
                      Driver: { givenName: "Example", familyName: "Driver" },
                    },
                  ],
                },
              ],
            },
          },
        }),
  );
  const r = await standingsRoute(
    new Request(
      "https://local/api/championship-standings?series=f1&kind=drivers",
    ),
    {},
    {},
  );
  assert.equal(r.status, 200);
  assert.equal(calls, 2);
  assert.equal((await r.json()).round, 2);
});
