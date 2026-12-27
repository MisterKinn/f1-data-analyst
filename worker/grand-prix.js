import { lapsimKernel } from "./lapsim/kernel.js";
import { lapsimAllTracks as tracks } from "./lapsim/tracks.js";
import { carsFor } from "./lapsim/scenario.js";
import { trackOrder, trackLabel, trackWarn } from "./simulator-controls.js";

const roster = [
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
const circuits = trackOrder(tracks).filter(
  (key) => tracks[key].map?.x.length === tracks[key].kappa.length,
);
export function grandPrix(params) {
  const track = circuits.includes(params.get("track"))
    ? params.get("track")
    : "spa-francorchamps";
  const weather = Object.hasOwn(conditions, params.get("weather"))
    ? params.get("weather")
    : "mild";
  const [airTempC, trackTempC] = conditions[weather];
  const count = [1, 3, 5, 10].includes(+params.get("laps"))
    ? +params.get("laps")
    : 3;
  const ids = params.has("entry")
    ? params.getAll("entry")
    : params.get("preset") === "eras"
      ? eras
      : mixed;
  const lineup = roster.filter(([id]) => ids.includes(id));
  if (lineup.length < 2 || lineup.length !== ids.length) return null;
  const k = lapsimKernel(),
    data = tracks[track],
    road = k.trackFromData(data),
    cars = carsFor(track);
  const env = k.conditionsFromWeather({
    airTempC,
    trackTempC,
    pressureHpa: 1013,
    humidityPct: 50,
    windSpeed: 0,
    windFromDeg: 0,
  });
  const rows = lineup
    .map(([id, label, color]) => {
      const result = k.simulateLap(road, cars[id].car, env);
      const lap = Math.round(result.lapTime * 1000);
      if (!Number.isFinite(lap) || lap <= 0)
        throw new Error("Invalid lap for " + id);
      const times = Array.from(result.time, (v) => Math.round(v * 1000));
      times.push(lap);
      return { id, label, color, lap, total: lap * count, times };
    })
    .sort((a, b) => a.total - b.total);
  const { x, y } = data.map;
  return { track, weather, airTempC, trackTempC, count, rows, x, y };
}

export function grandPrixPage(params, lang) {
  const en = lang === "en",
    t = (ko, eng) => (en ? eng : ko);
  const race = grandPrix(params);
  if (!race)
    return `<section data-no-translate><h1>${t("서로 다른 머신을 2대 이상 골라 주세요.", "Choose at least two different cars.")}</h1><a href="/grand-prix">${t("다시 선택하기", "Choose again")} ↗</a></section>`;
  const { track, count, weather, rows, airTempC, trackTempC } = race;
  const label = (id) => trackLabel(id, tracks[id]);
  const name = label(track);
  const option = (key, text, active) =>
    `<option value="${key}" ${key === active ? "selected" : ""}>${text}</option>`;
  const preset = (p, ids, title) =>
    `<a aria-current="${rows.length === ids.length && rows.every((r) => ids.includes(r.id))}" href="/grand-prix?preset=${p}&amp;track=${track}&amp;weather=${weather}&amp;laps=${count}">${title}</a>`;
  const data = JSON.stringify({ ...race, name, en }).replaceAll("<", "\\u003c");
  return `<section id="gp" data-no-translate>
 <style>${css}</style>
 <small>KONGBODA / GRAND PRIX</small>
 <h1>${t("나만의 가상 그랑프리", "Your virtual Grand Prix")}</h1>
 <p>${t("시대를 넘나드는 F1 대결부터 하이퍼카와의 혼합전까지. 같은 순간에 결승선을 통과하며 첫 랩을 시작합니다.", "Race F1 generations or mix in Hypercars. Each car begins its flying lap at the line at the same instant.")}</p>
 <div class="gp-layout">
 <form action="/grand-prix#race" method="get">
 <div class="gp-presets">${preset("mixed", mixed, t("F1 × 하이퍼카", "F1 × Hypercars"))}${preset("eras", eras, t("역대 F1 대결", "F1 through time"))}</div>
 <fieldset><legend>${t("출전 머신 · 2~6대", "Grid · 2–6 cars")}</legend>
 ${roster.map(([id, title, color]) => `<label><input type="checkbox" name="entry" value="${id}" style="accent-color:${color}" ${rows.some((r) => r.id === id) ? "checked" : ""}>${title}</label>`).join("")}</fieldset>
 <small>${t("2019는 뮌헨공대 기준 모델, 2027*은 예측 사양입니다.", "2019 uses the TUM reference car. 2027* is a projection.")}</small>
 <label>${t("서킷", "Circuit")}<select name="track">${circuits.map((id) => option(id, label(id), track)).join("")}</select></label>
 <label>${t("기온 / 노면 온도", "Air / track temperature")}<select name="weather">${Object.entries(
   conditions,
 )
   .map(([key, [air, road]]) =>
     option(key, air + "°C / " + road + "°C", weather),
   )
   .join("")}</select></label>
 <label>${t("주행 랩 수", "Race distance")}<select name="laps">${[1, 3, 5, 10].map((n) => option(n, n + t("랩", n === 1 ? " lap" : " laps"), count)).join("")}</select></label>
 <button class="primary">${t("이 조건으로 대결하기", "Run this race")} ↗</button>
 <small role="status"></small></form>
 <section id="race">
 <div class="gp-head"><strong>${name}</strong><span>${count} ${count === 1 ? "LAP" : "LAPS"} · ${airTempC}° / ${trackTempC}°</span></div>
 <canvas aria-label="${t("서킷 위 머신별 위치", "Car positions on the circuit")}"></canvas>
 <div class="gp-controls">
 <button id="play" type="button">▶ ${t("출발", "Start")}</button>
 <select id="speed" aria-label="${t("재생 속도", "Playback speed")}">${[1, 5, 10, 25, 50].map((v) => option(v, v + "×", 10)).join("")}</select>
 <output></output>
 <input type="range" aria-label="${t("경과 시간", "Elapsed time")}" min="0" max="${rows.at(-1).total}" step="1" value="0">
 </div>
 <div class="gp-table"><div><span>${t("순위", "Pos")}</span><span>${t("머신", "Car")}</span><span>${t("한 랩", "Lap time")}</span><span id="column">${t("합계 / 격차", "Total / gap")}</span></div>
 ${rows.map((r) => `<div data-id="${r.id}"><b></b><strong style="color:${r.color}">${r.label}</strong><span></span><span></span></div>`).join("")}</div>
 <div class="gp-actions"><button id="finish">${t("최종 결과", "Finish")}</button><button id="save">${t("결과 PNG 저장", "Save result PNG")}</button></div>
 </section></div>
 <p>${t("고스트 레이스 · 건조 노면, 무풍. LapSim의 동일 조건 단일 랩을 반복해 완주 시간을 계산합니다. 정지 출발, 차량 간 간섭, 연료·타이어 변화와 피트스톱은 반영하지 않습니다. 실제 경기 기록이나 공식 순위가 아닙니다.", "Ghost race · dry and still. Finish time repeats one LapSim flying lap under fixed conditions. Standing starts, traffic, fuel changes, tyre wear and pit stops are excluded. These are model results, not official times.")}</p>
 ${trackWarn(track, tracks[track]) ? `<p>⚠️ ${t("이 서킷은 예측 오차가 클 수 있습니다.", "Predictions may be less reliable at this circuit.")}</p>` : ""}
 <a href="/simulation?track=${track}&amp;car=${rows[0].id}&amp;vs=${rows[1].id}#compare">${t("상위 두 머신을 LapSim에서 자세히 비교하기", "Compare the top two in LapSim")} ↗</a>
 <small>${t("LapSim에서는 세션별 날씨와 기록 보정이 적용돼 결과가 달라질 수 있습니다.", "LapSim can differ due to session weather and recorded-lap corrections.")}</small>
 <script type="application/json" id="gp-data">${data}</script><script>(${raceClient.toString()})();</script></section>`;
}
const css = `
#gp{max-width:1190px;margin:auto;width:100%;min-width:0;line-height:1.5}
#gp h1{font-size:clamp(30px,4vw,54px);line-height:1.14;letter-spacing:-.055em;margin:12px 0}
#gp>small:first-of-type,#gp a{color:var(--mint);font-weight:700}
#gp small{display:block;font-size:13px;margin:6px 0}
#gp p,#gp small{opacity:.84;word-break:keep-all}
#gp .gp-layout{display:grid;grid-template-columns:minmax(270px,32%) minmax(0,1fr);gap:4%;margin:32px 0}
#gp form,#gp select,#gp fieldset,#gp #race{min-width:0;box-sizing:border-box}
#gp .gp-presets{display:flex;gap:15px;margin-bottom:18px}
#gp .gp-presets a{text-decoration:none;border-bottom:2px solid transparent;padding:10px 0}
#gp .gp-presets a[aria-current=false]{color:inherit}
#gp .gp-presets a[aria-current=true]{border-color:currentColor}
#gp fieldset{display:grid;grid-template-columns:1fr 1fr;border:none;padding:0;margin:0}
#gp legend,#gp form>label{font-weight:650;font-size:14px}
#gp fieldset label{display:flex;align-items:center;gap:6px;min-width:0;min-height:44px;cursor:pointer;font-size:14px}
#gp input{margin:0}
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
#gp .gp-controls input{width:100%;accent-color:#55e3c4;min-height:32px}
#gp output{margin-left:auto}
#gp .gp-table>div{display:grid;grid-template-columns:10% 40% 23% 27%;padding:11px 0;border-top:1px solid var(--line);font-size:clamp(12px,1.35vw,16px);align-items:center}
#gp .gp-table span:nth-last-child(-n+2){text-align:right}
#gp .gp-table>div:first-child{color:#acbfc6;font-size:12px}
#gp .gp-actions{margin-top:15px}
@media(max-width:840px){#gp .gp-layout{grid-template-columns:1fr;gap:20px;margin:18px 0}#gp fieldset label{font-size:13px}#gp button,#gp select{font-size:16px}#gp #race button{padding:6px 9px;font-size:14px}#gp .gp-table>div{font-size:clamp(11px,3vw,15px)}}
`;

function raceClient() {
  const root = document.getElementById("gp");
  const q = (s) => root.querySelector(s);
  const { rows, x, y, track, en, name, count, airTempC, trackTempC } =
    JSON.parse(q("#gp-data").textContent);
  const t = (ko, eng) => (en ? eng : ko);
  const form = q("form"),
    status = q("[role=status]");
  form.oninput = () => {
    status.textContent = t(
      "적용 전까지 이전 경기 결과가 표시됩니다.",
      "Run the race to apply these changes.",
    );
  };
  form.onsubmit = (e) => {
    if (form.querySelectorAll("input:checked").length < 2) {
      e.preventDefault();
      status.textContent = t(
        "머신을 2대 이상 선택하세요.",
        "Choose at least two cars.",
      );
      return;
    }
    status.textContent = t("계산 중…", "Calculating…");
  };
  const canvas = q("canvas"),
    play = q("#play"),
    seek = q("[type=range]"),
    duration = rows.at(-1).total;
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
  function draw() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(base, 0, 0, w, h);
    const order = results
      .map((r) => ({ ...r, d: distance(r, elapsed) }))
      .sort((a, b) => b.d - a.d || a.total - b.total);
    const final = elapsed === duration;
    if (!elapsed) order.sort((a, b) => a.label.localeCompare(b.label));
    q("#column").textContent = final
      ? t("합계 / 격차", "Total / gap")
      : t("진행", "Progress");
    order.forEach((r, i) => {
      const [pos, car, lap, value] = r.el.children;
      const rank = final || elapsed >= r.total ? r.rank : i + 1;
      pos.textContent = elapsed ? "P" + rank : "—";
      lap.textContent = elapsed >= r.lap ? fmt(r.lap) : "—";
      value.textContent =
        final || elapsed >= r.total
          ? r.rank === 1
            ? fmt(r.total)
            : gap(r.total - rows[0].total) + " s"
          : (r.d / n).toFixed(2) + t("랩", " L");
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
  function pause() {
    playing = false;
    cancelAnimationFrame(frame);
    play.textContent =
      elapsed === duration
        ? t("↻ 다시", "↻ Replay")
        : elapsed
          ? t("▶ 계속", "▶ Resume")
          : t("▶ 출발", "▶ Start");
  }
  function step(now) {
    elapsed = Math.min(
      duration,
      elapsed + (now - last) * Number(q("#speed").value),
    );
    last = now;
    draw();
    if (elapsed === duration) pause();
    else frame = requestAnimationFrame(step);
  }
  play.onclick = () => {
    if (playing) return pause();
    if (elapsed === duration) elapsed = 0;
    playing = true;
    play.textContent = t("Ⅱ 정지", "Ⅱ Pause");
    last = performance.now();
    frame = requestAnimationFrame(step);
  };
  seek.oninput = () => {
    elapsed = Number(seek.value);
    pause();
    draw();
  };
  q("#finish").onclick = () => {
    elapsed = duration;
    pause();
    draw();
  };
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
  });
  resize();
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
      count +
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
    a.click();
  };
}
