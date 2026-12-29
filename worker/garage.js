import { lapsimKernel } from "./lapsim/kernel.js";
import { lapsimAllTracks as tracks } from "./lapsim/tracks.js";
import { carsFor } from "./lapsim/scenario.js";
import { trackOrder, trackLabel } from "./simulator-controls.js";

const cars = carsFor("");
const rivals = {
  2025: "F1 2025",
  2026: "F1 2026",
  2027: "F1 2027",
  "wec-lmh": "WEC LMH",
  "wec-lmdh": "WEC LMDh",
};
const fields = [
  ["hp", "내연기관 출력", "ICE power", "hp", 450, 900, 680, 10],
  ["mass", "무게", "Mass", "kg", 700, 1100, 825, -10],
  ["drag", "공기저항", "Drag", "CdA", 0.8, 1.8, 1.15, -0.05],
  ["down", "다운포스", "Downforce", "ClA", 4, 12, 7.5, 0.2],
];
function machine({ hp, mass, drag, down }) {
  const base = cars["2025"].car;
  return {
    ...base,
    mass,
    pIce: hp * 745.7,
    cdA: drag,
    cdALow: (base.cdALow * drag) / base.cdA,
    clA: down,
    clALow: (base.clALow * down) / base.clA,
  };
}
export function points(times) {
  const sorted = [...times].sort((a, b) => a - b);
  return times.map((time) => {
    const start = sorted.indexOf(time),
      end = sorted.lastIndexOf(time) + 1;
    return (
      [10, 6, 4].slice(start, end).reduce((a, b) => a + b, 0) / (end - start)
    );
  });
}
function garageSettings(q = {}) {
  const input = {};
  for (const [key, , , , min, max, initial] of fields) {
    const n = Number(q[key]);
    input[key] =
      n >= min && n <= max ? Number(n.toFixed(min < 10 ? 2 : 0)) : initial;
  }
  const ids = [],
    fallback = ["monza", "suzuka", "spa-francorchamps"];
  for (const key of ["track", "r2", "r3"]) {
    ids.push(
      Object.hasOwn(tracks, q[key]) && !ids.includes(q[key])
        ? q[key]
        : fallback.find((id) => !ids.includes(id)),
    );
  }
  const vs = Object.hasOwn(rivals, q.vs) ? q.vs : "2025";
  const third =
    Object.hasOwn(rivals, q.third) && q.third !== vs
      ? q.third
      : vs === "2026"
        ? "2025"
        : "2026";
  return { input, ids, vs, third };
}

export function garageRun(q) {
  return runRounds(garageSettings(q));
}

function runRounds({ input, ids, vs, third }) {
  const k = lapsimKernel(),
    env = k.conditionsFromWeather({
      pressureHpa: 1013,
      airTempC: 25,
      trackTempC: 35,
      humidityPct: 50,
      windSpeed: 0,
      windFromDeg: 0,
    });
  const lineup = [machine(input), cars[vs].car, cars[third].car];
  const totals = [0, 0, 0],
    changes = [],
    split = [0, 0, 0],
    times = [];
  const rounds = ids.map((id, index) => {
    const track = k.trackFromData(tracks[id]);
    const run = (car) => k.simulateLap(track, car, env);
    const laps = lineup.map(run);
    if (!index) {
      for (const lap of laps.slice(0, 2))
        times.push([...lap.time, lap.lapTime]);
      for (let i = 0; i < track.kappa.length; i++) {
        const section =
          Math.abs(track.kappa[i]) < 0.001
            ? 0
            : laps[1].v[i] * 3.6 >= 180
              ? 1
              : 2;
        split[section] +=
          times[0][i + 1] - times[0][i] - (times[1][i + 1] - times[1][i]);
      }
      for (const [key, , , , min, max, , step] of fields) {
        const delta =
          input[key] + step > max || input[key] + step < min ? -step : step;
        changes.push({
          delta,
          gap:
            run(machine({ ...input, [key]: input[key] + delta })).lapTime -
            laps[0].lapTime,
        });
      }
    }
    const lapsMs = laps.map((l) => Math.round(l.lapTime * 1000));
    const score = points(lapsMs);
    score.forEach((p, i) => (totals[i] += p));
    return { id, name: trackLabel(id, tracks[id]), lapsMs, score };
  });
  const { x, y } = tracks[ids[0]].map;
  return { input, vs, third, rounds, totals, changes, split, times, x, y };
}

const css = `
#garage{width:100%;min-width:0;max-width:1100px;margin:auto;font-variant-numeric:tabular-nums}
#garage h1{font-size:clamp(28px,4vw,50px);letter-spacing:-.045em;margin:10px 0 18px}
#garage h2{font-size:21px;margin:26px 0 12px}
#garage .row{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
#garage .stage{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:22px}
#garage .pair{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
#garage form{display:grid;grid-template-columns:minmax(0,1fr);gap:13px;align-content:start}
#garage label{font-size:13px;display:grid;gap:5px;min-width:0}
#garage :is(input,select,button){font:inherit;color:inherit;min-width:0;max-width:100%;background:transparent;border:1px solid #87959e70;border-radius:8px;min-height:42px;padding:6px 9px}
#garage button{cursor:pointer;font-weight:650;font-size:14px}
#garage button.hot{color:#051917;background:#58e4c0;border-color:transparent}
#garage .race{background:#10181e;color:#f5fafb;border-radius:14px;padding:18px;display:flex;flex-direction:column;gap:12px;min-width:0}
#garage dialog{border:0;margin:0;padding:0;max-width:none;max-height:none;width:100%;height:100%;background:#10181e}
#garage .race:fullscreen,#garage .race.big{height:100%;box-sizing:border-box;overflow:auto;border-radius:0}
#garage .race canvas{display:block;width:100%;height:clamp(245px,38vh,455px);flex:1 0 auto;min-height:110px}
#garage .race:is(:fullscreen,.big) canvas{height:110px}
#garage .race input{width:100%;padding:0;accent-color:#58e4c0;min-height:22px;margin:0}
#garage .race select{color-scheme:dark}
#garage .clock{font:700 clamp(19px,3vw,30px) monospace}
#garage .timing{display:flex;gap:8px;justify-content:space-between;align-items:center;flex-wrap:wrap}
#garage .entry{border-bottom:1px solid #87959e50;display:flex;justify-content:space-between;gap:10px;padding:12px 0;font-size:15px}
#garage .note{font-size:13px;line-height:1.6;opacity:.8;margin:8px 0}
#garage .scroll{overflow:auto}
#garage table{width:100%;font-size:14px;border-collapse:collapse;white-space:nowrap}
#garage :is(td,th){padding:12px 8px;text-align:right;border-bottom:1px solid #87959e50}
#garage tr>:first-child{text-align:left}
#garage small{font-size:12px}
@media(max-width:830px){#garage .stage,#garage .analysis{grid-template-columns:minmax(0,1fr)}#garage .race{padding:12px}#garage .race canvas{height:260px}}
@media(max-height:480px){#garage .race:is(:fullscreen,.big){gap:4px;padding:6px 12px}#garage .race:is(:fullscreen,.big) .note{display:none}}
`;

// Only the public race fragment is deterministic. Keep account navigation and
// request metadata outside the cache. At most 16 × 128 Ki characters per worker.
const fragments = new Map();
export function garagePage(query, lang) {
  const settings = garageSettings(query);
  const key = JSON.stringify([lang === "en", settings]);
  const hit = fragments.get(key);
  const html = hit ?? renderGarage(settings, lang);
  if (html.length <= 128 * 1024) {
    fragments.delete(key);
    fragments.set(key, html);
    if (fragments.size > 16) fragments.delete(fragments.keys().next().value);
  }
  return html;
}

function renderGarage(settings, lang) {
  const en = lang === "en",
    t = (k, e) => (en ? e : k);
  const { input, vs, third, rounds, totals, changes, split, times, x, y } =
    runRounds(settings);
  const names = [t("내 차", "Custom"), rivals[vs], rivals[third]];
  const fmt = (ms) =>
    Math.floor(ms / 60000) +
    ":" +
    ((ms % 60000) / 1000).toFixed(3).padStart(6, "0");
  const delta = (v) =>
    (v >= 0.0005 ? "+" : "") + (Math.abs(v) < 0.0005 ? 0 : v).toFixed(3) + " s";
  const pts = (v) => Number(v.toFixed(2));
  const options = (ids, label, current) =>
    ids
      .map(
        (id) =>
          `<option value="${id}" ${current === id ? "selected" : ""}>${label(id)}</option>`,
      )
      .join("");
  const ids = trackOrder(tracks);
  const data = {
    en,
    x,
    y,
    times: times.map((row) => row.map((v) => +v.toFixed(5))),
    names,
    totals: totals.map(pts),
    title: rounds[0].name,
    lapsMs: rounds[0].lapsMs,
    input,
    track: rounds[0].id,
    laps: rounds[0].lapsMs.map(fmt),
  };
  const select = (name, label, list, key, current) =>
    `<label>${label}<select name="${name}">${options(list, key, current)}</select></label>`;
  const circuit = (i, label) =>
    select(
      i ? "r" + (i + 1) : "track",
      label,
      ids,
      (id) => trackLabel(id, tracks[id]),
      rounds[i].id,
    );
  const entry = (label, v) =>
    `<div class="entry"><span>${label}</span><b>${delta(v)}</b></div>`;
  return `<section id="garage" data-no-translate><style>${css}</style>
 <div class="timing"><small>KONGBODA &nbsp; / &nbsp; GARAGE &nbsp; 01</small><a href="/simulation?track=${rounds[0].id}&car=${vs}">LapSim ↗</a></div>
 <h1>${rounds[0].name}</h1>
 <div class="stage"><div class="race">
 <div class="timing">${names
   .slice(0, 2)
   .map(
     (n, i) =>
       `<div style="color:${i ? "#ff996b" : "#58e4c0"}"><small>${i ? "○" : "●"} ${n}</small><div class="clock">${data.laps[i]}</div></div>`,
   )
   .join("")}<button id="expand">${t("전체 화면", "Fullscreen")}</button></div>
 <canvas aria-label="${t("구간별로 더 빠른 차의 색을 표시한 서킷", "Track coloured by faster car per segment")}"></canvas>
 <div class="timing"><strong id="leader"></strong><small id="elapsed"></small></div>
 <input id="seek" type="range" min="0" max="10000" value="0" aria-label="${t("재생 위치", "Seek")}">
 <div class="timing"><div class="row"><button class="hot" id="play">${t("고스트 재생", "Play ghosts")}</button><button id="reset">↺ ${t("처음", "Reset")}</button>
 <select id="rate" aria-label="${t("배속", "Speed")}">${[1, 2, 4, 8].map((n) => `<option value="${n}" ${n === 4 ? "selected" : ""}>${n}×</option>`).join("")}</select></div>
 <button id="story">${t("스토리 저장", "Save story")} ↓ PNG</button></div>
 <div class="note">${t("각 구간에서 빠른 차의 색이 표시됩니다. 회색은 차이가 0.001초 미만인 구간입니다.", "Each segment shows the quicker car. Grey means less than 0.001 s apart.")}</div></div>
 <form action="/garage" method="get">
 ${circuit(0, t("고스트 레이스 · 1라운드", "Ghost race · Round 1"))}
 <div class="pair">${[vs, third].map((v, i) => select(i ? "third" : "vs", i ? t("시즌 참가 차량", "Season entry") : t("고스트 상대", "Ghost rival"), Object.keys(rivals), (id) => rivals[id], v)).join("")}</div>
 <strong>${t("내 차 설계", "Build your car")} · F1 2025</strong>
 <div class="pair">${fields.map(([key, k, e, unit, min, max]) => `<label>${t(k, e)} · ${unit}<input name="${key}" type="number" min="${min}" max="${max}" step="${min < 10 ? 0.01 : 1}" value="${input[key]}" required></label>`).join("")}</div>
 <div class="pair">${circuit(1, "2R")}${circuit(2, "3R")}</div>
 <button class="hot" type="submit">${t("설계 적용하고 3경기 계산", "Apply and race 3 rounds")}</button>
 <small role="status"></small>
 </form></div>
 <div class="pair analysis"><div><h2>${t("어디서 앞섰을까요?", "Where did you gain?")}</h2>
 ${[t("직선", "Straights"), t("고속 코너", "Fast corners"), t("저속 코너", "Slow corners"), t("한 랩 합계", "Full lap")].map((s, i) => entry(s, split[i] ?? split.reduce((a, b) => a + b))).join("")}
 <p class="note">${t("내 차 − 고스트. 음수이면 내 차가 빠릅니다. 반경 1km 초과는 직선, 나머지는 상대 속도 180km/h 기준으로 구분합니다.", "Custom minus rival. Negative is quicker. Straights have radius over 1 km. Fast corners start at 180 km/h for the rival.")}</p></div>
 <div><h2>${t("한 가지만 바꾸면?", "Change one thing")}</h2>
 ${changes.map(({ delta: d, gap }, i) => entry(t(fields[i][1], fields[i][2]) + " " + (d > 0 ? "+" : "") + d + " " + fields[i][3], gap)).join("")}
 <p class="note">${t("1라운드에서 내 차의 제원을 하나씩 바꿨을 때의 랩타임 변화입니다. 음수는 단축입니다.", "Lap time change for each independent adjustment in round 1. Negative saves time.")}</p></div></div>
 <h2>${t("가상 챔피언십", "Virtual championship")}</h2>
 <p>${t("종합 1위", "Leading")} · ${names.filter((_, i) => totals[i] === Math.max(...totals)).join(" / ")} · ${pts(Math.max(...totals))} pts</p>
 <div class="scroll"><table><thead><tr><th>${t("서킷", "Circuit")}</th>${names.map((n) => `<th>${n}</th>`).join("")}</tr></thead>
 <tbody>${rounds.map((r, i) => `<tr><th><a href="/garage?${new URLSearchParams({ ...input, vs, third, track: r.id, r2: rounds[(i + 1) % 3].id, r3: rounds[(i + 2) % 3].id })}">${r.name} ↗</a></th>${r.lapsMs.map((ms, j) => `<td>${fmt(ms)}<br><b>+${pts(r.score[j])}</b></td>`).join("")}</tr>`).join("")}</tbody>
 <tfoot><tr><th>${t("합계", "Points")}</th>${totals.map((v) => `<th>${pts(v)}</th>`).join("")}</tr></tfoot></table></div>
 <p class="note">${t("서킷을 누르면 해당 경기를 재생할 수 있습니다. 한 랩 기록 순으로 10·6·4점을 부여하며 밀리초까지 같으면 점수를 나눕니다.", "Open any round to replay it. Lap times earn 10, 6 and 4 points. Ties at the millisecond share points.")}</p>
 <p class="note">${t("모델 예측 · 건조 노면, 기온 25°C, 노면 35°C, 무풍. 서킷별 차량 보정이 없어 LapSim과 다를 수 있습니다. 규정 적합성은 평가하지 않습니다.", "Model prediction · dry, 25°C air, 35°C track, still air. No circuit-specific car adjustments or legality checks. Results can differ from LapSim.")}</p>
 <script type="application/json" id="garage-data">${JSON.stringify(data).replaceAll("<", "\\u003c")}</script><script>(${garageClient.toString()})();</script></section>`;
}
function garageClient() {
  const $ = (s) => document.querySelector("#garage " + s);
  const { en, x, y, times, names, totals, title, input, track, laps } =
    JSON.parse($("#garage-data").textContent);
  const t = (k, e) => (en ? e : k);
  const form = $("form"),
    f = form.elements;
  form.oninput = () => {
    $("[role=status]").textContent = t(
      "적용하면 기록과 이미지가 갱신됩니다.",
      "Apply to update results and story.",
    );
  };
  form.onsubmit = (e) => {
    if (
      new Set([f.track.value, f.r2.value, f.r3.value]).size < 3 ||
      f.vs.value === f.third.value
    ) {
      e.preventDefault();
      $("[role=status]").textContent = t(
        "서로 다른 서킷 3곳과 상대 2대를 선택하세요.",
        "Choose three distinct tracks and two different rivals.",
      );
    } else $("[role=status]").textContent = t("계산 중…", "Calculating…");
  };
  const colors = ["#58e4c0", "#ff996b"],
    n = x.length,
    duration = Math.max(...times.map((a) => a[n]));
  const xmin = Math.min(...x),
    ymax = Math.max(...y),
    dx = Math.max(...x) - xmin,
    dy = ymax - Math.min(...y);
  const gap = (i) => times[0][i] - times[1][i];
  function drawMap(c, w, h, line) {
    const scale = Math.min((w - line * 6) / dx, (h - line * 6) / dy);
    const p = x.map((v, i) => [
      (w - dx * scale) / 2 + (v - xmin) * scale,
      (h - dy * scale) / 2 + (ymax - y[i]) * scale,
    ]);
    p.push(p[0]);
    c.lineWidth = line;
    c.lineCap = "round";
    const step = Math.max(1, Math.round(n / 88));
    for (let i = 0; i < n; i += step) {
      const end = Math.min(n, i + step),
        diff = gap(end) - gap(i);
      c.strokeStyle = Math.abs(diff) < 0.001 ? "#83919a" : colors[+(diff > 0)];
      c.beginPath();
      c.moveTo(...p[i]);
      for (let j = i + 1; j <= end; j++) c.lineTo(...p[j]);
      c.stroke();
    }
    c.fillStyle = "white";
    c.fillRect(p[0][0] - line / 3, p[0][1] - line, line * 0.67, line * 2);
    return p;
  }
  const canvas = $("canvas"),
    ctx = canvas.getContext("2d"),
    leader = $("#leader"),
    clock = $("#elapsed"),
    seek = $("#seek"),
    rate = $("#rate"),
    playButton = $("#play"),
    base = document.createElement("canvas");
  let points,
    width, height, pixelRatio,
    elapsed = 0,
    last,
    playing = false,
    frame;
  function resize() {
    const ratio = Math.min(2, devicePixelRatio), w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h || (w === width && h === height && ratio === pixelRatio)) return;
    width = w;
    height = h;
    pixelRatio = ratio;
    canvas.width = base.width = w * ratio;
    canvas.height = base.height = h * ratio;
    const c = base.getContext("2d");
    c.scale(ratio, ratio);
    ctx.scale(ratio, ratio);
    points = drawMap(c, w, h, 6);
    paint();
  }
  function position(a) {
    if (elapsed >= a[n]) return n;
    let l = 0,
      r = n;
    while (r - l > 1) {
      const m = (l + r) >> 1;
      if (a[m] <= elapsed) l = m;
      else r = m;
    }
    return l + (elapsed - a[l]) / (a[r] - a[l]);
  }
  function at(i, fn) {
    const j = Math.floor(i);
    return fn(j) + (fn(Math.min(n, j + 1)) - fn(j)) * (i - j);
  }
  function paint() {
    if (!points) return;
    ctx.clearRect(0, 0, width, height);
    ctx.drawImage(base, 0, 0, width, height);
    const pos = times.map(position);
    pos.forEach((v, j) => {
      ctx.beginPath();
      ctx.arc(
        at(v, (i) => points[i][0]),
        at(v, (i) => points[i][1]),
        j ? 10 : 6,
        0,
        Math.PI * 2,
      );
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#081015";
      ctx.stroke();
      if (!j) {
        ctx.fillStyle = colors[j];
        ctx.fill();
      } else {
        ctx.strokeStyle = colors[j];
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    });
    const d =
      elapsed >= duration
        ? (Math.round(times[0][n] * 1000) - Math.round(times[1][n] * 1000)) /
          1000
        : at(Math.min(...pos), gap);
    const label =
      elapsed === 0
        ? t("출발선", "Start")
        : Math.abs(d) < 0.0005
          ? t("동률", "Even")
          : names[+(d > 0)] +
            "  " +
            Math.abs(d).toFixed(3) +
            t("초 앞섬", " s ahead");
    const time =
      elapsed.toFixed(1) + " / " + duration.toFixed(1) + " s";
    if (leader.textContent !== label) leader.textContent = label;
    if (clock.textContent !== time) clock.textContent = time;
    seek.value = (elapsed / duration) * 10000;
  }
  function tick(now) {
    elapsed = Math.min(
      duration,
      elapsed + (Math.max(0, now - last) * Number(rate.value)) / 1000,
    );
    last = now;
    paint();
    if (elapsed >= duration) play(false);
    else frame = requestAnimationFrame(tick);
  }
  function play(on) {
    cancelAnimationFrame(frame);
    playing = on;
    if (on) {
      if (elapsed >= duration) elapsed = 0;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
    const label = on
      ? t("일시정지", "Pause")
      : t("고스트 재생", "Play ghosts");
    if (playButton.textContent !== label) playButton.textContent = label;
  }
  playButton.onclick = () => play(!playing);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && playing) play(false);
  });
  $("#reset").onclick = () => {
    play(false);
    elapsed = 0;
    paint();
  };
  seek.oninput = (e) => {
    play(false);
    elapsed = duration * (e.target.value / 10000);
    paint();
  };
  const box = $(".race");
  const dialog = document.createElement("dialog");
  $("#expand").closest("#garage").append(dialog);
  dialog.onclose = () => {
    box.classList.remove("big");
    form.before(box);
    label();
  };
  function label() {
    $("#expand").textContent =
      document.fullscreenElement === box || box.classList.contains("big")
        ? t("닫기", "Exit")
        : t("전체 화면", "Fullscreen");
  }
  $("#expand").onclick = async () => {
    if (document.fullscreenElement === box) await document.exitFullscreen();
    else if (dialog.open) dialog.close();
    else
      try {
        await box.requestFullscreen();
      } catch {
        box.classList.add("big");
        dialog.append(box);
        dialog.showModal();
      }
    label();
  };
  document.addEventListener("fullscreenchange", label);
  new ResizeObserver(resize).observe(canvas);
  resize();
  $("#story").onclick = () => {
    const png = document.createElement("canvas");
    png.width = 1080;
    png.height = 1920;
    const c = png.getContext("2d");
    c.fillStyle = "#10181e";
    c.fillRect(0, 0, 1080, 1920);
    function line(str, y, size, color = "white") {
      c.font = "bold " + size + "px sans-serif";
      c.fillStyle = color;
      c.fillText(str, 74, y, 932);
    }
    line("KONGBODA     /     GHOST LAP", 162, 36, colors[0]);
    line(title, 286, 68);
    c.save();
    c.translate(60, 330);
    drawMap(c, 960, 660, 16);
    c.restore();
    for (let j = 0; j < 2; j++)
      line(names[j] + "     " + laps[j], 1100 + 110 * j, 76, colors[j]);
    line(
      input.hp +
        " hp    " +
        input.mass +
        " kg    CdA " +
        input.drag +
        "    ClA " +
        input.down,
      1320,
      38,
    );
    line("CHAMPIONSHIP    /    3 ROUNDS", 1460, 32, "#a4b3bf");
    totals
      .map((p, i) => [p, names[i]])
      .sort((a, b) => b[0] - a[0])
      .forEach(([p, name], j) =>
        line(name + "     " + p + " pts", 1530 + j * 67, 46),
      );
    line(
      "MODEL SIMULATION    ·    kongboda-motorsports.vercel.app",
      1790,
      30,
      "#a4b3bf",
    );
    const a = document.createElement("a");
    a.download = "kongboda-" + track + ".png";
    a.href = png.toDataURL("image/png");
    a.click();
  };
}
