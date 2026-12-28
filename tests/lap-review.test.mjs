import test from "node:test";
import assert from "node:assert/strict";
import { sectorTrace } from "../worker/lap-review.js";
import { compactCircuit, expandCircuit, lapsimClientScript, lapsimScript, simulationPage } from "../worker/simulation.js";
import { gzipSync } from "node:zlib";
import { firstViewState } from "../worker/lapsim/view-keys.js";
import { websiteRoute } from "../worker/website.js";
import { lapsimF1Poles } from "../worker/lapsim/f1-poles-data.js";
import { popularPair } from "../worker/popular-pair.js";
import { featuredRaces } from "../worker/grid.js";
import { lapPreview } from "../worker/simulation.js";

test("trace preserves lap and each sector boundary, including unequal speed", () => {
  const series = sectorTrace(
    [20, 12, 45, 30, 60, 34],
    { lap: 12, sectors: [3, 5, 4] },
    { sectors: [10, 20], ds: 5 },
  );
  assert.deepEqual([series[0], series[2], series[4], series[6]], [0, 3, 8, 12]);
  assert.ok(series.slice(1).every((x, i) => x > series[i]));
  assert.deepEqual(sectorTrace([10, 10], { lap: 6 }, {}), [0, 3, 6]);
});

const js = lapsimScript();
const { K, computeView, R } = new Function(
  js.slice("(()=>{".length, js.lastIndexOf(";(")) +
    ";return {K,computeView,R:{renderMap,renderTrace,evolutionDelta,evolutionCurve,lineTrack,brakeZones,lapChannels,blendLine,blendOff}};",
)();
const data = JSON.parse(
  simulationPage({ track: "monza", car: "2025" }, "en").match(
    /id="lapsim-data">([\s\S]*?)<\/script>/,
  )[1],
);
const view = (car, extra = {}) =>
  computeView(K, data, { ...firstViewState(data, car), ...extra }, R);

test("first load stays light and circuit coordinates round-trip exactly", () => {
  const client = lapsimClientScript();
  assert.ok(Buffer.byteLength(client) < 80000);
  assert.doesNotMatch(client, /function computeView/);
  new Function(client);
  const raw = simulationPage({ track: "monza", car: "2025" }, "en");
  const packed = compactCircuit(raw);
  assert.ok(gzipSync(packed).length < gzipSync(raw).length * 0.96);
  const read = html => JSON.parse(html.split('id="lapsim-data">')[1].split("<")[0]);
  assert.deepEqual(expandCircuit(read(packed)), data);
  const precise = {line:{left:[[0.123456,1]]}};
  assert.deepEqual(read(compactCircuit('id="lapsim-data">'+JSON.stringify(precise))), precise);
});

test("split three-car workers preserve ranking, chart and transferred samples", () => {
  const state = {...firstViewState(data,"2025"),compareIds:["2026","2028"],view:"compare"};
  function worker() {
    let result;
    const target = {postMessage(m, transfer = []) {
      assert.ifError(m.err);
      result = structuredClone(m,{transfer});
    }};
    new Function("self","WorkerGlobalScope",js)(target,class {});
    target.onmessage({data:{data}});
    return extra => {
      target.onmessage({data:{id:1,state,...extra}});
      return result;
    };
  }
  const main = worker();
  assert.ok(main({prefill:[state.carId],keep:true}).warmed);
  const {pairs} = worker()({prefill:state.compareIds}).v;
  assert.equal(pairs.length,2);
  const actual = main({pairs}).v;
  const expected = view("2025",state);
  assert.deepEqual(actual.cmpRows,expected.cmpRows);
  assert.equal(actual.traceSvg,expected.traceSvg);
  const speed = v => v.tel.lanes[0].ser[0].v;
  assert.ok(speed(actual) instanceof Float64Array);
  assert.deepEqual([...speed(actual)],speed(expected));
  assert.deepEqual(main({}).v.tel,actual.tel);
});

test("rematches skip unchanged lap and line simulations, bound memory and preserve results", () => {
  let calls = 0;
  const kernel = {...K, simulateLap(...args) { calls++; return K.simulateLap(...args); }};
  const resources = {...R,laps:new Map()};
  const run = (ids,options={})=>computeView(kernel,data,{
    ...firstViewState(data,"2025"),compareIds:ids,...options
  },resources);
  const first = run(["2026","2028"]);
  assert.ok(calls > 0);
  calls = 0;
  const match = run(["2028"]);
  assert.equal(calls,0);
  assert.equal(match.cmpRows[1].lap,first.cmpRows[2].lap);
  assert.equal(JSON.stringify(match),JSON.stringify(view("2025",{compareIds:["2028"]})));
  const changed = run(["2028"],{drs:false});
  assert.ok(calls>0);
  assert.equal(changed.cmpRows[1].lap,match.cmpRows[1].lap);
  for(let i=0;i<4;i++)run(["wec-lmh"],{mode:"manual",manual:{airTempC:18+i},cardOnly:true});
  assert.equal(resources.laps.size,6);
});

test("worker delivers comparison standings before chart data", () => {
  const messages=[];
  const target={postMessage:m=>messages.push(m)};
  new Function("self",js)(target);
  target.onmessage({data:{data}});
  target.onmessage({data:{id:15,state:{...firstViewState(data,"2025"),compareIds:["2026"]}}});
  assert.equal(messages.length,2);
  assert.equal(messages[0].id,15);
  assert.deepEqual(messages[0].rows,messages[1].v.cmpRows);
  assert.ok(messages[1].v.mapSvg);
});

test("featured matches and both Monza directions have finite publishing scope", () => {
  for(const pair of featuredRaces) assert.ok(popularPair(...pair));
  assert.ok(popularPair("monza","2025","2026"));
  assert.ok(popularPair("monza","2026","2025"));
  assert.ok(!popularPair("monza","2026","wec-lmh"));
});

test("card-only simulation matches a three-car manual run and filters invalid inputs", () => {
  const p=new URLSearchParams("track=monza&car=2025&vs=2026&vs2=wec-lmh&weather=20,31,50,1000,2,90&private=example");
  const {query,manual}=lapPreview(p,"en");
  assert.ok(!("private" in query));
  const actual=simulationPage({...query,manual},"en",null,null,query.vs);
  const full=view("2025",{compareIds:[query.vs,query.vs2],manual,mode:"manual"});
  assert.deepEqual(actual,full.cmpRows);
  assert.deepEqual(full.review.spreads,[null,null,null]);
  for(const [key,value] of [["car","constructor"],["vs","2025"],["track","unknown"],["weather","20,31,50,1000,2,360"]]){
    const bad=new URLSearchParams(p);
    bad.set(key,value);
    assert.equal(lapPreview(bad,"en"),undefined);
  }
});

test("review compares the pole with the pre-correction lap and skips incompatible conditions", () => {
  const v = view("2025", { compareIds: ["2026"] });
  assert.deepEqual(v.review.measured, lapsimF1Poles.monza[2025].sectors);
  assert.equal(v.review.spreads[1],v.cmpRows[1].lap*data.cars["2026"].unc.pct/100);
  assert.ok(
    Math.abs(v.review.sectors.reduce((a, b) => a + b, 0) - v.review.raw) < 1e-8,
  );
  assert.notEqual(v.review.raw, v.cmpRows[0].lap);
  assert.ok(!view("2025", { mode: "manual" }).review.measured);
  assert.ok(!view("2027").review.measured);
  assert.ok(!view("wec-lmh").review.measured);
  const times = v.splits.map((s, i) =>
    sectorTrace(s, v.cmpRows[i], data.track),
  );
  assert.equal(times[1].at(-1) - times[0].at(-1), v.cmpRows[1].gap);
});
test("isolated physics probes use the selected settings and leave the race unchanged", () => {
  const initial = view("2025");
  const probes = view("2025", { probe: true });
  assert.equal(probes.baseLap, initial.review.raw);
  assert.deepEqual(
    probes.probes.map(([key, a, b]) => [key, Math.round(b - a)]),
    [
      ["air", 10],
      ["mass", -10],
      ["wind", 5],
    ],
  );
  assert.ok(
    probes.probes.every(
      (x) => Number.isFinite(x[3]) && x[3] !== probes.baseLap,
    ),
  );
  const manual = view("2025", {
    mode: "manual",
    manual: { airTempC: 20, windFromDeg: 42 },
    probe: true,
  });
  assert.equal(manual.direction, 42);
  assert.equal(manual.probes[0][1], 20);
  assert.deepEqual(view("2025").cmpRows, initial.cmpRows);
});
test("on-demand local QR encoder produces a valid-size symbol for a manual three-car link", async () => {
  const response = websiteRoute(
    new Request("https://example.com/assets/qr.js"),
  );
  assert.equal(response.status, 200);
  const { qrcode } = await import(
    "data:text/javascript;base64," +
      Buffer.from(await response.text()).toString("base64")
  );
  const code = qrcode(0, "M");
  code.addData(
    "https://kongboda-motorsports.vercel.app/simulation?track=monza&car=2025&vs=2026&vs2=wec-lmh&weather=20%2C31%2C50%2C1000%2C2%2C90#compare",
  );
  code.make();
  assert.equal(code.getModuleCount() % 4, 1);
  assert.ok(code.isDark(0, 0) && !code.isDark(1, 1) && code.isDark(3, 3));
});
