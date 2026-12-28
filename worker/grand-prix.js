import { pacePanel } from "./gp-pace.js";
import { buildTools, designReport } from "./gp-build.js";
import { gapTrace } from "./gp-trace.js";
import { lapsimKernel } from "./lapsim/kernel.js";
import { lapsimAllTracks as tracks } from "./lapsim/tracks.js";
import { carsFor } from "./lapsim/scenario.js";
import { archive } from "./gp-replay-data.js";
import { trackOrder, trackLabel, trackWarn } from "./simulator-controls.js";

import {
  designOf,
  prototypeCar,
  upgrades,
  workshop,
  seriesPanel,
  roundIds,
} from "./gp-series.js";
export const roster = [
  ["base2019", "F1 2019 · TUM", "#fece65"],
  ["2025", "F1 2025", "#4ee1bd"],
  ["2026", "F1 2026", "#ff9169"],
  ["2027", "F1 2027*", "#beabff"],
  ["wec-lmh", "WEC LMH", "#67bcff"],
  ["wec-lmdh", "WEC LMDh", "#ff8fbb"],
];
const eras = ["base2019", "2025", "2026"];
const mixed = ["2025", "2026", "wec-lmh", "wec-lmdh"];
const conditions = { cool: [12, 18], mild: [25, 35], hot: [34, 50] };
// Manual inputs use LapSim's order, units and control limits.
export function gpWeather(raw) {
  if (Object.hasOwn(conditions, raw)) return raw;
  const values = raw?.split(",") ?? [];
  const limits = [
    [-5, 45],
    [5, 65],
    [0, 100],
    [760, 1040],
    [0, 15],
    [0, 359],
  ];
  return values.length === 6 &&
    limits.every(
      ([lo, hi], i) =>
        /^-?\d{1,4}(?:\.\d{1,6})?$/.test(values[i]) &&
        +values[i] >= lo &&
        +values[i] <= hi,
    )
    ? values.map(Number).join(",")
    : "mild";
}
function weatherValues(key) {
  return Object.hasOwn(conditions, key)
    ? [...conditions[key], 50, 1013, 0, 0]
    : key.split(",").map(Number);
}
export const circuits = trackOrder(tracks).filter(
  (key) => tracks[key].map?.x.length === tracks[key].kappa.length,
);
export function grandPrix(params) {
  if (params.get("preset") === "archive") {
    const track = Object.hasOwn(archive, params.get("track"))
      ? params.get("track")
      : "monza";
    const { x, y } = tracks[track].map;
    const rows = archive[track]
      .map(({ year, driver, times }, i) => {
        const lap = times.at(-1);
        return {
          id: String(year),
          label: year + " · " + driver,
          color: i ? "#4ee1bd" : "#fece65",
          times,
          lap,
          total: lap,
        };
      })
      .sort((a, b) => a.lap - b.lap);
    return { track, x, y, rows, count: 1, replay: true };
  }
  const track = circuits.includes(params.get("track"))
    ? params.get("track")
    : "spa-francorchamps";
  const weather = gpWeather(params.get("weather"));
  const [airTempC, trackTempC] = weatherValues(weather);
  const count = [1, 3, 5, 10].includes(+params.get("laps"))
    ? +params.get("laps")
    : 3;
  const ids = params.has("entry")
    ? params.getAll("entry")
    : params.get("preset") === "eras"
      ? eras
      : mixed;
  const lineup = roster.filter(([id]) => ids.includes(id));
  const design = ids.includes("custom") ? designOf(params) : null;
  if (design) lineup.push(["custom", "KR-01", "#ffdc40"]);
  if (lineup.length < 2 || lineup.length > 6 || lineup.length !== ids.length)
    return null;
  const simulate = simulator(track, weather);
  const rows = lineup
    .map(([id, label, color]) => {
      const result = simulate(id, design);
      const lap = Math.round(result.lapTime * 1000);
      if (!Number.isFinite(lap) || lap <= 0)
        throw new Error("Invalid lap for " + id);
      const times = Array.from(result.time, (v) => Math.round(v * 1000));
      times.push(lap);
      return { id, label, color, lap, total: lap * count, times };
    })
    .sort((a, b) => a.total - b.total);
  const { x, y } = tracks[track].map;
  return {
    ...(design ? { design } : {}),
    track,
    weather,
    airTempC,
    trackTempC,
    count,
    rows,
    x,
    y,
  };
}

function simulator(track, weather) {
  const [
    airTempC,
    trackTempC,
    humidityPct,
    pressureHpa,
    windSpeed,
    windFromDeg,
  ] = weatherValues(weather);
  const k = lapsimKernel(),
    road = k.trackFromData(tracks[track]),
    cars = carsFor(track);
  const env = k.conditionsFromWeather({
    airTempC,
    trackTempC,
    pressureHpa,
    humidityPct,
    windSpeed,
    windFromDeg,
  });
  return (id, design) =>
    k.simulateLap(
      road,
      id === "custom" ? prototypeCar(cars.base2019.car, design) : cars[id].car,
      env,
    );
}

export function splitGap({ track, rows }) {
  const [winner, second] = rows;
  const { kappa } = lapsimKernel().trackFromData(tracks[track]);
  const split = [0, 0];
  for (let i = 0; i < kappa.length; i++) {
    const delta = (r) => r.times[i + 1] - r.times[i];
    split[Math.abs(kappa[i]) < 0.001 ? 0 : 1] += delta(second) - delta(winner);
  }
  return split;
}

export function raceQuery(race, track = race.track, from) {
  const query = new URLSearchParams({ track });
  if (race.replay) query.set("preset", "archive");
  else {
    for (const row of race.rows) query.append("entry", row.id);
    query.set("weather", race.weather);
    query.set("laps", race.count);
    race.design?.forEach((v, i) => query.set(upgrades[i], v));
  }
  if (from) query.set("from", from);
  return query;
}

export function challengeQuery(race) {
  const q = raceQuery({
    ...race,
    rows: [...race.rows].sort((a, b) => a.id.localeCompare(b.id)),
  });
  q.set("challenge", "1");
  return q;
}

export function grandPrixPage(params, lang, race = grandPrix(params)) {
  const en = lang === "en",
    t = (ko, eng) => (en ? eng : ko);
  const challenge = params.get("challenge") === "1";
  if (!race)
    return `<section data-no-translate><h1>${params.getAll("entry").includes("custom") && !designOf(params) ? t("각 항목을 0~4점, 합계 6점 이내로 설정해 주세요.", "Use 0–4 points per upgrade and 6 in total at most.") : t("서로 다른 차를 2~6대 골라 주세요.", "Choose two to six different cars.")}</h1><a href="/grand-prix">${t("다시 선택하기", "Choose again")} ↗</a></section>`;
  const {
    track,
    count,
    weather = "mild",
    rows,
    airTempC,
    trackTempC,
    replay,
  } = race;
  const label = (id) => trackLabel(id, tracks[id]);
  const name = label(track);
  const available = replay
    ? circuits.filter((id) => Object.hasOwn(archive, id))
    : circuits;
  const start = params.get("season");
  const season =
    !challenge &&
    !replay &&
    circuits.includes(start) &&
    roundIds(start).includes(track);
  const cup = season
    ? seriesPanel(race, start, grandPrix, raceQuery, label, t)
    : "";
  const from = challenge ? null : params.get("from");
  const previous =
    from !== track && available.includes(from)
      ? grandPrix(raceQuery(race, from))
      : null;
  const rank = (list, row) => list.findIndex((r) => r.total === row.total) + 1;
  const [first, second] = rows;
  const seconds = (ms) => (Math.abs(ms) / 1000).toFixed(3) + t("초", " s");
  const splits = splitGap(race);
  const gap = second.lap - first.lap;
  const straight = splits[0] >= splits[1];
  const win = seconds(Math.max(...splits));
  const loss = seconds(Math.min(...splits));
  const explanation =
    Math.min(...splits) < 0
      ? straight
        ? t(
            `코너에서 잃은 ${loss}를 직선에서 ${win} 벌어 만회했습니다.`,
            `A ${win} gain on the straights offset a ${loss} loss in corners.`,
          )
        : t(
            `직선에서 잃은 ${loss}를 코너에서 ${win} 벌어 만회했습니다.`,
            `A ${win} gain in corners offset a ${loss} loss on the straights.`,
          )
      : splits[0] === splits[1]
        ? t(
            "직선과 코너의 격차가 같았습니다.",
            "The gains were equal on straights and in corners.",
          )
        : straight
          ? t(
              "직선에서 더 큰 차이가 났습니다.",
              "Most of the gap came on straights.",
            )
          : t(
              "코너에서 더 큰 차이가 났습니다.",
              "Most of the gap came in corners.",
            );
  const pace = pacePanel(race, t);
  const analysis = `<div id="report" hidden>
    <div class="gp-podium">${rows
      .filter((r) => rank(rows, r) <= 3)
      .map(
        (r) =>
          `<div style="--car:${r.color}"><b>P${rank(rows, r)}</b>${r.label}</div>`,
      )
      .join("")}</div>
    <details id="review"><summary>${t("격차와 추월 다시 보기", "Replay gaps and passes")}</summary>
    <div class="gp-actions">${["a", "b"].map((key, i) => `<select id="car-${key}" aria-label="${t("비교할 차", "Car")} ${i + 1}">${rows.map((r, j) => `<option value="${j}" ${i === j ? "selected" : ""}>${r.label}</option>`).join("")}</select>`).join("")}</div>
    <small id="scale"></small>
    <svg viewBox="0 0 500 100" preserveAspectRatio="none" aria-label="${t("주행 거리별 시간 차이", "Time gap by distance")}"><path d="M0 50H500" stroke="#82979f" stroke-dasharray="4 4"/><polyline fill="none" stroke="#55e3c4" stroke-width="2"/><g/></svg>
    <small>${t("같은 지점을 지난 시간 차이입니다. 0.02초 이상 앞선 차가 바뀐 시점을 눌러 0.5배속으로 보세요.", "Gap at equal distance. Select a change of lead confirmed by 0.02 s to replay at half speed.")}</small>
    <div id="passes" class="gp-actions"></div></details>
    <h2>${t("승부를 가른 구간", "Where the gap opened")}</h2>
    <p>${count > 1 && gap ? t(`${count}랩 합계 ${seconds(second.total - first.total)} 차이 · `, `${seconds(second.total - first.total)} over ${count} laps · `) : ""}${gap ? t(`${first.label} 우승 · ${second.label}보다 한 랩에 ${seconds(gap)} 빨랐습니다.`, `${first.label} beat ${second.label} by ${seconds(gap)} per lap.`) : t("두 차가 같은 기록으로 마쳤습니다.", "The top two tied.")} ${explanation}</p>
    ${race.design ? designReport(race, params, simulator(track, weather), t) : ""}
    ${replay ? t("<small>속도 자료로 추정한 구간별 차이입니다. 드라이버와 주행 조건은 시즌마다 다릅니다.</small>", "<small>Segment gaps are estimated from speed. Drivers and conditions vary by season.</small>") : ""}
    ${splits.map((ms, i) => `<div class="gp-split"><span>${i ? t("코너", "Corners") : t("직선", "Straights")}</span><i style="--gain:${(100 * Math.abs(ms)) / Math.max(1, ...splits.map(Math.abs))}%;--car:${ms < 0 ? second.color : first.color}"></i><strong>${ms ? (ms < 0 ? second : first).label + " · " + seconds(ms) : t("동률", "Tie")}</strong></div>`).join("")}
    <small>${t("각 구간에서 앞선 차와 한 랩 동안 벌린 시간입니다. 곡률이 0.001/m 미만인 구간을 직선으로 봅니다.", "Each row shows the faster car and its gain per lap. Straights have absolute curvature below 0.001/m.")}</small>
    ${
      previous
        ? `<h2>${label(from)} → ${name}</h2>${rows
            .map((r) => {
              const old = previous.rows.find((a) => a.id === r.id);
              const before = rank(previous.rows, old),
                after = rank(rows, r);
              return `<div class="gp-change"><span>${r.label}${replay ? " / " + t("이전", "previous") + " " + old.label : ""}</span><b>P${before} → P${after} ${before > after ? "▲" : before < after ? "▼" : "–"}</b></div>`;
            })
            .join("")}`
        : ""
    }
    ${pace.markup}
  </div>`;
  const option = (key, text, active) =>
    `<option value="${key}" ${key === active ? "selected" : ""}>${text}</option>`;
  const preset = (p, ids, title) =>
    `<a aria-current="${rows.length === ids.length && rows.every((r) => ids.includes(r.id))}" href="/grand-prix?preset=${p}&amp;track=${track}&amp;weather=${weather}&amp;laps=${count}">${title}</a>`;
  const data = JSON.stringify({
    ...race,
    name,
    en,
    rows: rows.map((r) => ({
      ...r,
      times: r.times.map((v, i) => (i ? v - r.times[i - 1] : v)),
    })),
    invite: String(challengeQuery(race)),
    query:
      String(raceQuery(race, track, previous?.track)) +
      (season ? "&season=" + start : ""),
    rematch: String(raceQuery(race, track, track)),
  }).replaceAll("<", "\\u003c");
  return `<section id="gp" data-no-translate>
 <style>${css}</style>
 <small>KONGBODA / GRAND PRIX</small>
 <h1>${t("나만의 가상 그랑프리", "Your virtual Grand Prix")}</h1>
 <p>${t("시대를 넘나드는 F1 대결부터 하이퍼카와의 혼합전까지. 같은 순간에 결승선을 통과하며 첫 랩을 시작합니다.", "Race F1 generations or mix in Hypercars. Each car begins its flying lap at the line at the same instant.")}</p>
 <div class="gp-layout">
 <form action="/grand-prix#race" method="get">
 <div class="gp-presets">${preset("mixed", mixed, t("F1 × 하이퍼카", "F1 × Hypercars"))}${preset("eras", eras, t("역대 F1 대결", "F1 through time"))}<a aria-current="${!!replay}" href="/grand-prix?preset=archive&amp;track=${Object.hasOwn(archive, track) ? track : "monza"}">${t("예선 리플레이", "Qualifying replay")}</a></div>
 ${
   replay
     ? `<input type="hidden" name="preset" value="archive"><strong>F1 2023 × 2024</strong><p>${t("두 시즌의 실제 예선 최고 랩을 겹쳐 봅니다. 서킷에 따라 드라이버가 달라집니다.", "Overlay the quickest qualifying laps from two seasons. Drivers vary by circuit.")}</p>`
     : `
 <fieldset><legend>${t("출전 차 · 2~6대", "Grid · 2–6 cars")}</legend>
 ${roster.map(([id, title, color]) => `<label><input type="checkbox" name="entry" value="${id}" style="accent-color:${color}" ${rows.some((r) => r.id === id) ? "checked" : ""}>${title}</label>`).join("")}</fieldset>
 ${workshop(race.design, t)}
 ${race.design ? `<input type="hidden" name="before" value="${race.design.join("")}">` : ""}
 <small>${t("2019는 뮌헨공대 기준 모델, 2027*은 예측 사양입니다.", "2019 uses the TUM reference car. 2027* is a projection.")}</small>
 `
 }
 <label>${t("서킷", "Circuit")}<select name="track">${available.map((id) => option(id, label(id), track)).join("")}</select></label>
 ${
   replay
     ? ""
     : `
 <label>${t("기온 / 노면 온도", "Air / track temperature")}<select name="weather">${Object.entries(
   conditions,
 )
   .map(([key, [air, road]]) =>
     option(key, air + "°C / " + road + "°C", weather),
   )
   .join(
     "",
   )}${Object.hasOwn(conditions, weather) ? "" : option(weather, `LapSim · ${airTempC}°C / ${trackTempC}°C`, weather)}</select></label>
 ${Object.hasOwn(conditions, weather) ? "" : `<small>${t("수동 조건", "Manual conditions")} · ${weather.split(",")[2]}% · ${weather.split(",")[3]} hPa · ${weather.split(",")[4]} m/s · ${weather.split(",")[5]}°</small>`}
 <label>${t("주행 랩 수", "Race distance")}<select name="laps">${[1, 3, 5, 10].map((n) => option(n, n + t("랩", n === 1 ? " lap" : " laps"), count)).join("")}</select></label>
 `
 }
 <button class="primary">${replay ? t("예선 기록 불러오기", "Load qualifying laps") : t("이 조건으로 대결하기", "Run this race")} ↗</button>
 <small role="status"></small></form>
 <section id="race">
 <small>${replay ? t("실측 예선 랩 · 위치는 추정", "Recorded qualifying laps · estimated positions") : t("LapSim 예상 기록 · 같은 조건의 한 랩 반복", "LapSim estimate · repeated flying lap")}</small>
 ${
   challenge
     ? `<div id="picks"><strong>${t("어느 차가 이길까요? 한 대를 고르면 출발합니다.", "Pick the winner to start the race.")}</strong><div class="gp-actions">${[
         ...rows,
       ]
         .sort((a, b) => a.label.localeCompare(b.label))
         .map(
           (r) =>
             `<button type="button" data-pick="${r.id}">${r.label}</button>`,
         )
         .join("")}</div></div><p aria-live="polite" id="prediction"></p>`
     : ""
 }
 <div class="gp-head"><strong>${name}</strong><span>${replay ? "2023 × 2024 · QUALIFYING" : `${count} ${count === 1 ? "LAP" : "LAPS"} · ${airTempC}° / ${trackTempC}°`}</span></div>
 <div class="gp-stage"><div id="lights" hidden aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div><b id="flag" hidden>🏁 FINISH</b>
 <canvas aria-label="${t("서킷 위 각 차의 위치", "Car positions on the circuit")}"></canvas>
 </div>
 <div class="gp-controls">
 <button id="play" type="button">▶ ${t("출발", "Start")}</button>
 <select id="speed" aria-label="${t("재생 속도", "Playback speed")}">${[0.25, 0.5, 1, 5, 10, 25, 50].map((v) => option(v, v + "×", 10)).join("")}</select>
 <output></output>
 <input type="range" aria-label="${t("경과 시간", "Elapsed time")}" min="0" max="${rows.at(-1).total}" step="1" value="0">
 </div>
 <div class="gp-table"><div><span>${t("순위", "Pos")}</span><span>${t("차", "Car")}</span><span>${t("한 랩", "Lap time")}</span><span id="column">${t("합계 / 격차", "Total / gap")}</span></div>
 ${rows.map((r) => `<div data-id="${r.id}"><b></b><strong style="color:${r.color}">${r.label}</strong><span></span><span></span></div>`).join("")}</div>
 <div class="gp-actions"><button id="finish">${t("최종 결과", "Finish")}</button><button id="invite">${t("친구에게 도전장 보내기", "Challenge a friend")}</button><button id="copy">${t("대결 링크 복사", "Copy race link")}</button><button id="save">${t("결과 PNG 저장", "Save result PNG")}</button></div>
 <small aria-live="polite" id="feedback"></small><input hidden readonly id="manual" aria-label="URL">
 ${analysis}
 ${replay ? "" : cup || `<a id="season" href="/grand-prix?${String(raceQuery(race)).replaceAll("&", "&amp;")}&amp;season=${track}#cup">${t("이 조건으로 3라운드 챔피언십 보기", "Run a three-round championship")} →</a>`}
 <label class="gp-rematch">${t("다른 서킷에서 재대결", "Rematch on another circuit")}<select id="next">${available
   .filter((id) => id !== track)
   .map((id) =>
     option(id, label(id), track === "monza" ? "monte-carlo" : "monza"),
   )
   .join("")}</select></label>
 <a id="rematch" href="/grand-prix">${t("순위 비교하기", "Compare positions")} →</a>
 </section></div>
 ${
   replay
     ? `<p>${t("출처 · TracingInsights 2023·2024 예선. 비가 기록된 세션은 제외했습니다. 완주 시간은 실측이며 지도 위치와 구간별 격차는 속도로 추정합니다. 경기마다 날씨와 드라이버가 달라 차의 성능만 비교할 수는 없습니다.", "Source · TracingInsights 2023 and 2024 qualifying, excluding rain-flagged sessions. Finish times are recorded. Positions and segment gaps are estimated from speed. Conditions and drivers vary, so gaps do not isolate car performance.")}</p>`
     : `
 <p>${t("고스트 레이스 · 건조 노면. LapSim의 동일 조건 단일 랩을 반복해 완주 시간을 계산합니다. 정지 출발, 차량 간 간섭, 연료·타이어 변화와 피트스톱은 반영하지 않습니다. 실제 경기 기록이나 공식 순위가 아닙니다.", "Ghost race · dry track. Finish time repeats one LapSim flying lap under fixed conditions. Standing starts, traffic, fuel changes, tyre wear and pit stops are excluded. These are model results, not official times.")}</p>
 ${trackWarn(track, tracks[track]) ? `<p>⚠️ ${t("이 서킷은 예측 오차가 클 수 있습니다.", "Predictions may be less reliable at this circuit.")}</p>` : ""}
 ${[first, second].some((r) => r.id === "custom") ? "" : `<a id="top-two" href="/simulation?track=${track}&amp;car=${rows[0].id}&amp;vs=${rows[1].id}&amp;weather=${weatherValues(weather).join(",")}#compare">${t("1위와 2위 차를 LapSim에서 자세히 비교하기", "Compare the top two in LapSim")} ↗</a>`}
 <small>${t("LapSim에 같은 날씨를 적용합니다. 기록 보정 방식에 따라 결과가 달라질 수 있습니다.", "LapSim uses the same weather. Lap corrections can affect the result.")}</small>
 `
 }
 <script type="application/json" id="gp-data">${data}</script><script>(${raceClient.toString()})(${gapTrace.toString()},${replay ? "null" : buildTools.toString()});${pace.code}</script></section>`;
}
const css = `
#gp{max-width:1190px;margin:auto;width:100%;min-width:0;line-height:1.5}
#gp h1{font-size:clamp(30px,4vw,54px);line-height:1.14;letter-spacing:-.055em;margin:12px 0}
#gp>small:first-of-type,#gp a{color:var(--mint);font-weight:700}
#gp small{display:block;font-size:13px;margin:6px 0}
#gp p,#gp small{opacity:.84;word-break:keep-all}
#gp .gp-layout{display:grid;grid-template-columns:minmax(270px,32%) minmax(0,1fr);gap:4%;margin:32px 0}
#gp form,#gp select,#gp fieldset,#gp #race{min-width:0;box-sizing:border-box}
#gp .gp-presets{display:flex;gap:0 13px;flex-wrap:wrap;margin-bottom:18px;font-size:14px}
#gp .gp-presets a{text-decoration:none;border-bottom:2px solid transparent;padding:10px 0}
#gp .gp-presets a[aria-current=false]{color:inherit}
#gp .gp-presets a[aria-current=true]{border-color:currentColor}
#gp fieldset{display:grid;grid-template-columns:1fr 1fr;border:none;padding:0;margin:0}
#gp legend,#gp form>label{font-weight:650;font-size:14px}
#gp fieldset label{display:flex;align-items:center;gap:6px;min-width:0;min-height:44px;cursor:pointer;font-size:14px}
#gp input{margin:0}
#gp summary,#gp #season{cursor:pointer;padding:12px 0;color:var(--mint)}
#gp #season{display:block}
#gp .gp-lab,#gp #cup,#gp #review{border-block:1px solid var(--line);margin:12px 0;padding-bottom:6px}
#gp #car-url,#gp #pace select{max-width:100%;min-width:0}
#gp #pace{border-block:1px solid var(--line);margin:14px 0;padding-bottom:8px}
#gp #pace .gp-actions{margin:10px 0}
#gp #pace label{font-size:14px}
#gp #pace input[type=range]{width:100%;min-height:44px;accent-color:#55e3c4}
#gp #pace table{width:100%;font-size:clamp(11px,2.7vw,14px);text-align:right;border-spacing:0}
#gp #pace td,#gp #pace th{border-bottom:1px solid var(--line);padding:5px 0}
#gp #pace details[open]{max-height:320px;overflow:auto}
#gp #pace thead{position:sticky;top:0;background:#0d1519}
#gp .plans{font-size:14px}
#gp .plans div{display:flex;gap:2px;margin:5px 0 12px;text-align:center;color:#081714;line-height:28px;font-weight:650}
#gp .plans span{border-radius:4px;white-space:nowrap;font-size:12px}
#gp .gp-lab svg{display:block;max-width:285px;margin:auto}
#gp #pace small{display:block;margin-block:8px}
#gp #pace label:not([hidden]){display:block;padding-block:10px}
#gp .gp-lab label{display:block;font-size:14px;margin:12px 0}
#gp .gp-lab b{float:right;font-weight:500;color:#ffdc40}
#gp .gp-lab input[type=range]{width:100%;min-height:44px;accent-color:#ffdc40}
#gp #cup table{width:100%;font-size:14px;text-align:right;margin:12px 0;border-collapse:collapse}
#gp #cup th:first-child{text-align:left}
#gp #cup td,#gp #cup th{padding:8px 2px;border-bottom:1px solid var(--line)}
#gp #cup a[aria-current=true]{color:var(--text)}
#gp #cup a{font-size:14px;padding:8px 0}
#gp #review svg{width:100%;height:118px;display:block;margin:8px 0}
#gp #review select{max-width:100%;flex:1}
#gp #passes{max-height:144px;overflow:auto}
#gp input[type=checkbox]{width:17px;height:17px;flex:none}
#gp button,#gp select{font:inherit;font-size:15px;cursor:pointer;min-height:44px;border-radius:8px;padding:8px 12px;background:var(--surface);color:inherit;border:1px solid var(--line)}
#gp form>label{display:block;margin:14px 0}
#gp form select{display:block;width:100%;margin-top:5px}
#gp button.primary,#gp #play{background:#55e3c4;color:#081714;font-weight:700}
#gp button.primary{width:100%}
#gp #race{scroll-margin-top:90px;align-self:start;background:#0d1519;color:#edf4f6;border-radius:14px;padding:clamp(12px,2vw,26px);font-variant-numeric:tabular-nums;--surface:#162228;--line:#314047}
#gp .gp-head,#gp .gp-controls,#gp .gp-actions{display:flex;align-items:center;gap:10px;justify-content:space-between;flex-wrap:wrap}
#gp .gp-head span,#gp output{font-size:13px;color:#b5c6ca}
#gp canvas{width:100%;height:clamp(210px,32vh,365px);display:block}
#gp .gp-controls input{width:100%;accent-color:#55e3c4;min-height:44px}
#gp output{margin-left:auto}
#gp .gp-table>div{display:grid;grid-template-columns:10% 40% 23% 27%;padding:11px 0;border-top:1px solid var(--line);font-size:clamp(12px,1.35vw,16px);align-items:center}
#gp .gp-table span:nth-last-child(-n+2){text-align:right}
#gp .gp-table>div:first-child{color:#acbfc6;font-size:12px}
#gp .gp-actions{margin-top:15px}
#gp [hidden]{display:none!important}
#gp .gp-stage{position:relative}
#gp #lights,#gp #flag{position:absolute;left:50%;transform:translateX(-50%);top:10px;padding:9px 14px;background:#040a0f;border-radius:20px;display:flex;gap:8px;white-space:nowrap;letter-spacing:.12em;font-size:13px}
#gp #lights i{height:18px;width:18px;border-radius:50%;background:#31383b}
#gp #lights .lit{background:#ff453b;box-shadow:0 0 12px #ff453b99}
#gp .gp-actions button{flex:auto}
#gp #manual,#gp #next{width:100%;box-sizing:border-box;min-height:44px;font-size:16px}
#gp .gp-rematch{display:block;border-top:1px solid var(--line);margin:20px 0 0;padding-top:16px;font-weight:700}
#gp #next{margin-top:8px}
#gp #rematch{display:inline-flex;align-items:center;color:#55e3c4;min-height:44px}
#gp #report h2{font-size:19px;margin:22px 0 8px;color:inherit}
#gp #report p{font-size:15px;margin:6px 0 14px;color:inherit}
#gp .gp-podium{display:flex;align-items:end;gap:4px;margin-top:20px}
#gp .gp-podium div{flex:1;text-align:center;border-top:3px solid var(--car);background:linear-gradient(#ffffff12,transparent);padding:10px 2px;font-size:clamp(12px,1.6vw,16px)}
#gp .gp-podium b{display:block;color:var(--car);font-size:22px}
#gp .gp-podium div:first-child{padding-top:28px}
#gp .gp-podium div:nth-child(2){order:-1;padding-top:18px}
#gp .gp-split,#gp .gp-change{display:flex;gap:10px;justify-content:space-between;align-items:center;font-size:14px;padding:8px 0}
#gp .gp-change b{white-space:nowrap}
#gp .gp-split i{flex:1;height:5px;background:linear-gradient(to right,var(--car) var(--gain),#314047 var(--gain))}
#gp .gp-split span{min-width:4em}
#gp .gp-split strong{font-size:13px;text-align:right;width:min(58%,190px)}
#gp .gp-table [data-move=up] b{color:#55e3c4}
#gp .gp-table [data-move=down] b{color:#ff9169}
#gp .gp-table [data-move=up] b:after{content:"↑"}
#gp .gp-table [data-move=down] b:after{content:"↓"}
@media(max-width:480px){#gp .gp-table>div{grid-template-columns:13% 32% 25% 30%}#gp .gp-controls{gap:5px}#gp .gp-controls output{font-size:11px}#gp #race #speed{padding:4px}#gp .gp-actions{gap:6px}#gp .gp-controls input{min-height:44px}}
@media(max-width:840px){#gp .gp-layout{grid-template-columns:1fr;gap:20px;margin:18px 0}#gp fieldset label{font-size:13px}#gp button,#gp select{font-size:16px}#gp #race button{padding:6px 9px;font-size:14px}#gp .gp-table>div{font-size:clamp(11px,3vw,15px)}}
`;

function raceClient(gapTrace, buildTools) {
  const root = document.getElementById("gp");
  const q = (s) => root.querySelector(s);
  const {
    rows,
    x,
    y,
    track,
    en,
    name,
    count,
    airTempC,
    trackTempC,
    invite,
    query,
    rematch,
    replay,
  } = JSON.parse(q("#gp-data").textContent);
  for (const row of rows)
    for (let i = 1; i < row.times.length; i++) row.times[i] += row.times[i - 1];
  const t = (ko, eng) => (en ? eng : ko);
  const form = q("form"),
    status = q("[role=status]");
  const lab = q(".gp-lab");
  if (lab) buildTools(lab, t);
  function tune(changed) {
    if (!lab) return;
    const enter = lab.querySelector("input");
    const inputs = [...lab.querySelectorAll("[type=range]")];
    if (inputs.includes(changed)) enter.checked = true;
    let used = inputs.reduce((n, input) => n + Number(input.value), 0);
    const over = used > 6;
    for (const input of [changed, ...inputs]) {
      if (used <= 6) break;
      if (!inputs.includes(input)) continue;
      const cut = Math.min(Number(input.value), used - 6);
      input.value -= cut;
      used -= cut;
    }
    const [p, l, a] = inputs.map((input) => Number(input.value));
    const radius = (v) => 10 + 10 * v;
    lab.querySelector("polygon").setAttribute(
      "points",
      [
        [120, 72 - radius(p)],
        [120 + radius(l), 72],
        [120, 72 + radius(a)],
        [120 - radius(4 - a), 72],
      ].join(" "),
    );
    if (changed) {
      q("#car-message").textContent = "";
      q("#car-url").hidden = true;
    }
    const wing = a - 2,
      sign = wing > 0 ? "+" : "";
    const values = [
      "+" + 2 * p + "%",
      "−" + 3 * l + " kg",
      sign + 4 * wing + "% / " + sign + 3 * wing + "%",
    ];
    inputs.forEach(
      (input, i) =>
        (input.parentElement.querySelector("b").textContent = values[i]),
    );
    q("#budget").textContent =
      t("개발 예산 ", "Budget ") +
      used +
      "/6 · " +
      (over
        ? t(
            "예산을 모두 썼습니다. 다른 항목을 먼저 낮춰 주세요.",
            "Budget spent. Lower another setting first.",
          )
        : t("윙은 다운포스 / 저항 순입니다.", "Wing shows downforce / drag."));
  }
  tune();
  form.oninput = (e) => {
    tune(e.target);
    status.textContent = t(
      "적용 전까지 이전 경기 결과가 표시됩니다.",
      "Run the race to apply these changes.",
    );
  };
  form.onsubmit = (e) => {
    if (form.querySelectorAll("input:checked").length > 6) {
      e.preventDefault();
      status.textContent = t(
        "최대 6대까지 출전할 수 있습니다.",
        "Enter up to six cars.",
      );
      return;
    }
    if (!replay && form.querySelectorAll("input:checked").length < 2) {
      e.preventDefault();
      status.textContent = t(
        "차를 2대 이상 선택하세요.",
        "Choose at least two cars.",
      );
      return;
    }
    status.textContent = t("계산 중…", "Calculating…");
  };
  const canvas = q("canvas"),
    play = q("#play"),
    seek = q(".gp-controls [type=range]"),
    duration = rows.at(-1).total;
  const feedback = q("#feedback"),
    manual = q("#manual"),
    lights = q("#lights");
  const urlFor = (params) =>
    location.origin + "/grand-prix?" + params + "#race";
  let pick;
  const picks = q("#picks");
  if (picks) {
    const lock = (locked) => {
      for (const el of [seek, play, q("#finish"), q("#save"), q("#copy")])
        el.disabled = locked;
      for (const el of [
        q("#rematch"),
        q(".gp-rematch"),
        q("#top-two"),
        q("#season"),
      ])
        if (el) el.style.display = locked ? "none" : "";
    };
    lock(true);
    picks.onclick = (e) => {
      pick = rows.find((r) => r.id === e.target.dataset.pick);
      if (!pick) return;
      picks.style.display = "none";
      lock(false);
      q("#prediction").textContent = t("내 선택 · ", "My pick · ") + pick.label;
      play.focus({ preventScroll: true });
      play.click();
    };
  }
  q("#copy").onclick = () => copy(query);
  q("#invite").onclick = () => copy(invite);
  async function copy(link) {
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(urlFor(link));
      feedback.textContent = t(
        link === invite
          ? "도전장 링크를 복사했습니다. 친구에게 붙여 넣어 주세요."
          : "대결 링크를 복사했습니다.",
        link === invite ? "Challenge link copied." : "Race link copied.",
      );
    } catch {
      manual.value = urlFor(link);
      manual.hidden = false;
      manual.select();
      feedback.textContent = t(
        "선택된 링크를 복사하세요.",
        "Copy the selected link.",
      );
    }
  }
  const next = q("#next");
  next.onchange = () => {
    const params = new URLSearchParams(rematch);
    params.set("track", next.value);
    q("#rematch").href = urlFor(params).replace("#race", "#report");
  };
  next.onchange();
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const ranks = new Map();
  const left = Math.min(...x),
    top = Math.max(...y),
    width = Math.max(...x) - left,
    height = top - Math.min(...y);
  const fmt = (ms) =>
    Math.floor(ms / 60000) +
    ":" +
    ((ms % 60000) / 1000).toFixed(3).padStart(6, "0");
  const gap = (ms) => "+" + (ms / 1000).toFixed(3);
  const results = rows.map((r, i) => ({
    ...r,
    rank: rows.findIndex((a) => a.total === r.total) + 1,
    el: root.querySelectorAll("[data-id]")[i],
  }));
  const n = x.length;
  function distance(r, time) {
    if (time >= r.total) return count * n;
    const part = time % r.lap,
      a = r.times;
    let lo = 0,
      hi = n;
    while (hi - lo > 1) {
      const mid = (lo + hi) >> 1;
      if (a[mid] <= part) lo = mid;
      else hi = mid;
    }
    return (
      Math.floor(time / r.lap) * n +
      lo +
      (part - a[lo]) / Math.max(1, a[hi] - a[lo])
    );
  }
  function map(ctx, w, h, pad) {
    const s = Math.min((w - 2 * pad) / width, (h - 2 * pad) / height);
    const points = x.map((v, i) => [
      (v - left - width / 2) * s + w / 2,
      (top - y[i] - height / 2) * s + h / 2,
    ]);
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#82979f";
    ctx.lineWidth = 3;
    ctx.beginPath();
    for (const p of points) ctx.lineTo(...p);
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "#fff";
    ctx.fillRect(points[0][0] - 2, points[0][1] - 7, 4, 14);
    return points;
  }
  const ctx = canvas.getContext("2d"),
    base = document.createElement("canvas");
  let points,
    elapsed = 0,
    playing = false,
    last,
    frame;
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight,
      dpr = Math.min(2, devicePixelRatio);
    canvas.width = base.width = w * dpr;
    canvas.height = base.height = h * dpr;
    const bg = base.getContext("2d");
    bg.scale(dpr, dpr);
    ctx.scale(dpr, dpr);
    points = map(bg, w, h, 16);
    draw();
  }
  let showingResult;
  const setText = (el, value) => {
    if (el.textContent !== value) el.textContent = value;
  };
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(base, 0, 0, w, h);
    const order = results
      .map((r) => ({ ...r, d: distance(r, elapsed) }))
      .sort((a, b) => b.d - a.d || a.total - b.total);
    const final = elapsed === duration;
    if (showingResult !== final) {
      showingResult = final;
      q("#report").hidden = !final;
      q("#flag").hidden = !final;
      q("#column").textContent = final
        ? t("합계 / 격차", "Total / gap")
        : t("진행", "Progress");
    }
    if (pick && final) {
      const winners = rows.filter((r) => r.total === rows[0].total);
      const verdict = winners.includes(pick)
        ? t("적중!", "Correct!")
        : t("아쉬워요!", "Close!");
      q("#prediction").textContent =
        verdict +
        t(" 내 선택 · ", " My pick · ") +
        pick.label +
        t(" / 우승 · ", " / Winner · ") +
        winners.map((r) => r.label).join(" & ");
    }
    if (!elapsed) order.sort((a, b) => a.label.localeCompare(b.label));
    order.forEach((r, i) => {
      const [pos, car, lap, value] = r.el.children;
      const rank = final || elapsed >= r.total ? r.rank : i + 1;
      const prev = ranks.get(r.id);
      if (!playing || final || !elapsed) {
        delete r.el.dataset.move;
      } else if (prev && prev.rank !== rank) {
        r.el.dataset.move = rank < prev.rank ? "up" : "down";
      } else if (!prev || performance.now() - prev.at > 850)
        delete r.el.dataset.move;
      if (!elapsed) ranks.clear();
      else if (!prev || prev.rank !== rank)
        ranks.set(r.id, { rank, at: performance.now() });
      setText(pos, elapsed ? "P" + rank : "—");
      setText(lap, elapsed >= r.lap ? fmt(r.lap) : "—");
      setText(
        value,
        final || elapsed >= r.total
          ? r.rank === 1
            ? fmt(r.total)
            : gap(r.total - rows[0].total) + " s"
          : (r.d / n).toFixed(2) + t("랩", " L"),
      );
      const table = r.el.parentElement;
      if (table.children[i + 1] !== r.el)
        table.insertBefore(r.el, table.children[i + 1]);
    });
    for (const r of order.reverse()) {
      const p = r.d % n,
        i = Math.floor(p),
        f = p - i,
        a = points[i],
        b = points[(i + 1) % n];
      ctx.fillStyle = r.color;
      ctx.strokeStyle = "#0d1519";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(
        a[0] + (b[0] - a[0]) * f,
        a[1] + (b[1] - a[1]) * f,
        6,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      ctx.stroke();
    }
    seek.value = elapsed;
    q("output").textContent =
      "L" +
      Math.min(count, 1 + Math.floor(elapsed / rows[0].lap)) +
      "/" +
      count +
      " · " +
      fmt(Math.floor(elapsed));
  }
  let clipEnd = 0,
    priorSpeed;
  const review = q("#review");
  const a = q("#car-a"),
    b = q("#car-b");
  const speed = q("#speed");
  function resetClip() {
    if (clipEnd) speed.value = priorSpeed;
    clipEnd = 0;
  }
  function renderReview() {
    if (a.value === b.value)
      (this === a ? b : a).value = String((Number(a.value) + 1) % rows.length);
    const left = rows[a.value],
      right = rows[b.value];
    const { samples, passes, peak } = gapTrace(left, right, count);
    const chart = q("#review svg");
    const y = (ms) => 50 - (46 * ms) / peak;
    chart
      .querySelector("polyline")
      .setAttribute(
        "points",
        samples.map(([x, g]) => x + "," + y(g)).join(" "),
      );
    chart.querySelector("g").innerHTML = passes
      .map(
        (p) => '<path stroke="' + p.leader.color + '" d="M' + p.x + ' 0v100"/>',
      )
      .join("");
    q("#scale").textContent =
      t("위 ", "Above ") +
      left.label +
      " / " +
      t("아래 ", "Below ") +
      right.label +
      " · ±" +
      (peak / 1000).toFixed(3) +
      " s";
    const list = q("#passes");
    list.replaceChildren();
    if (!passes.length)
      list.textContent = t(
        "두 차의 순위가 바뀌지 않았습니다.",
        "No position changes between these cars.",
      );
    for (const p of passes) {
      const button = document.createElement("button");
      button.textContent =
        fmt(Math.round(p.time)) + " · " + p.leader.label + " ↗";
      button.onclick = () => {
        pause();
        resetClip();
        priorSpeed = speed.value;
        speed.value = "0.5";
        clipEnd = Math.min(duration, p.time + 2000);
        elapsed = Math.max(0, p.time - 2000);
        draw();
        canvas.scrollIntoView({ block: "center" });
        play.click();
      };
      list.append(button);
    }
  }
  review.ontoggle = () => {
    if (review.open) renderReview();
  };
  a.onchange = b.onchange = renderReview;
  speed.onchange = () => {
    clipEnd = 0;
  };
  function pause() {
    playing = false;
    lights.hidden = true;
    cancelAnimationFrame(frame);
    play.textContent =
      elapsed === duration
        ? t("↻ 다시", "↻ Replay")
        : elapsed
          ? t("▶ 계속", "▶ Resume")
          : t("▶ 출발", "▶ Start");
  }
  function step(now) {
    if (now < last) {
      Array.from(lights.children).forEach((lamp, i) =>
        lamp.classList.toggle("lit", last - now <= (5 - i) * 340),
      );
      frame = requestAnimationFrame(step);
      return;
    }
    lights.hidden = true;
    elapsed = Math.min(
      duration,
      clipEnd || duration,
      elapsed + (now - last) * Number(q("#speed").value),
    );
    last = now;
    draw();
    if (elapsed === duration || (clipEnd && elapsed >= clipEnd)) {
      pause();
      resetClip();
    } else frame = requestAnimationFrame(step);
  }
  play.onclick = () => {
    if (playing) return pause();
    if (elapsed === duration) {
      elapsed = 0;
      draw();
    }
    playing = true;
    play.textContent = t("Ⅱ 정지", "Ⅱ Pause");
    lights.hidden = !!elapsed || reduced.matches;
    for (const lamp of lights.children) lamp.classList.remove("lit");
    last = performance.now() + (lights.hidden ? 0 : 1700);
    frame = requestAnimationFrame(step);
  };
  seek.oninput = () => {
    resetClip();
    elapsed = Number(seek.value);
    pause();
    draw();
  };
  q("#finish").onclick = () => {
    resetClip();
    elapsed = duration;
    pause();
    draw();
    q("#report").scrollIntoView({ block: "nearest", behavior: "instant" });
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  if (new URLSearchParams(query).has("from")) {
    elapsed = duration;
    pause();
  }
  resize();
  // The result starts hidden. Wait for the page layout before following its anchor.
  if (location.hash === "#report" && elapsed === duration) {
    window.addEventListener(
      "load",
      () => {
        if (!q("#report").hidden)
          q("#report").scrollIntoView({ behavior: "instant", block: "center" });
      },
      { once: true },
    );
  }
  new ResizeObserver(resize).observe(canvas);
  q("#save").onclick = () => {
    const image = document.createElement("canvas");
    image.width = image.height = 1200;
    const c = image.getContext("2d");
    c.fillStyle = "#0d1519";
    c.fillRect(0, 0, 1200, 1200);
    const text = (s, x, y, size, color = "#edf4f6", max = 1060) => {
      c.font = "bold " + size + "px sans-serif";
      c.fillStyle = color;
      c.fillText(s, x, y, max);
    };
    text("KONGBODA   /   VIRTUAL GRAND PRIX", 66, 80, 32, "#55e3c4");
    text(name, 66, 164, 58);
    text(
      replay
        ? t(
            "F1 2023 × 2024 · 예선 기록 · TracingInsights",
            "F1 2023 × 2024 · Qualifying · TracingInsights",
          )
        : count +
            (count === 1 ? " LAP" : " LAPS") +
            "    ·    " +
            airTempC +
            "°C / " +
            trackTempC +
            "°C    ·    " +
            t("고스트 레이스 · 모델 예측", "Ghost race · model projection"),
      66,
      220,
      29,
    );
    c.save();
    c.translate(60, 245);
    map(c, 1080, 305, 15);
    c.restore();
    text(t("최종 순위", "Classification"), 66, 608, 25);
    text(t("한 랩", "Lap"), 697, 608, 25);
    text(t("합계 / 격차", "Total / gap"), 925, 608, 25);
    results.forEach((r, i) => {
      const y = 675 + i * 72;
      text("P" + r.rank + "   " + r.label, 66, y, 40, r.color, 600);
      text(fmt(r.lap), 697, y, 35);
      text(
        r.rank === 1 ? fmt(r.total) : gap(r.total - rows[0].total) + " s",
        925,
        y,
        35,
        "#edf4f6",
        245,
      );
    });
    text("kongboda-motorsports.vercel.app/grand-prix", 66, 1150, 28, "#b5c6ca");
    const a = document.createElement("a");
    a.download = "kongboda-gp-" + track + ".png";
    a.href = image.toDataURL();
    a.textContent = t("PNG 다시 저장", "Download PNG again");
    a.id = "download";
    feedback.replaceChildren(a);
    a.click();
    if (matchMedia("(pointer:coarse)").matches) {
      const preview = new Image();
      preview.src = a.href;
      preview.alt = t("대결 결과", "Race result");
      preview.style.width = "100%";
      feedback.append(
        t(
          "이미지를 길게 눌러 저장하세요.",
          "Touch and hold the image to save.",
        ),
        preview,
      );
    }
  };
}
