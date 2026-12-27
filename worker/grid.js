import { homeMethods } from "./home-pitch.js";

export function duel(lang, page) {
  const t = (k, e) => (lang === "en" ? e : k);
  return (
    '<section class="grid-title" data-no-translate><h1>' +
    t("한 랩의 차이는 어디서 날까요?", "Where is a lap won?") +
    "</h1><p>" +
    t(
      "꽁보다 모터스포츠는 실제 경기 기록을 바탕으로 F1과 내구 레이스를 시뮬레이션합니다. 머신을 비교하고 셋업과 피트 전략을 직접 바꿔 보세요.",
      "Kongboda uses real race data to simulate Formula 1 and endurance racing. Compare cars, tune a setup or try a different pit strategy.",
    ) +
    ' <a href="#how-it-works">' + t("꽁보다의 뜻과 분석 방식", "Our name and methods") +
    ' ↓</a></p><div class="grid-example"><div><small>' +
    t("예시 대결 · 모델 예측", "EXAMPLE · MODEL PROJECTION") +
    '</small><h2>' + t("몬자", "Monza") +
    ' · F1 2027 <i>vs</i> 2026</h2><p class="grid-takeaway">' +
    t("세 구간 중 어디에서 가장 큰 차이가 날까요?",
      "Which of the three sectors makes the biggest difference?") +
    '</p></div><div class="grid-choices"><a class="button primary" href="/simulation?track=monza&car=2027&vs=2026#compare">' +
    t("머신 바꿔 보기", "Change cars") +
    ' ↗</a><a href="#what-if">' + t("다른 대결 보기", "More matchups") +
    ' ↓</a></div></div></section><div class="grid-duel">' +
    page +
    '</div><div class="grid-links" data-no-translate><a href="/garage">' +
    t("머신 설계 · 고스트 레이스", "Garage · Ghost race") +
    ' ↗</a><a href="/setup?track=monza&wet=1">' +
    t("웻 셋업", "Wet setup") +
    '</a><a href="/strategy?track=monza">' +
    t("피트 전략", "Pit strategy") +
    '</a><a href="/racing">' +
    t("경기 일정과 결과", "Calendar & results") +
    '</a></div>' + homeMethods(lang) +
    '<section id="what-if" class="grid-lab" data-no-translate><h2>What if</h2>' +
    [
      [
        "spa-francorchamps",
        "2026",
        "wec-lmh",
        "Spa",
        t(
          "F1과 르망 하이퍼카가 함께 달린다면?",
          "F1 against a Le Mans Hypercar",
        ),
      ],
      [
        "monte-carlo",
        "2025",
        "2026",
        "Monaco",
        t(
          "좁은 시가지에서 2025년과 2026년 F1이 만난다면?",
          "F1 2025 against 2026 on city streets",
        ),
      ],
      [
        "monza",
        "2025",
        "2026",
        "Monza",
        t(
          "같은 두 머신이 긴 직선에서 다시 만난다면?",
          "The same cars on long straights",
        ),
      ],
      [
        "le-mans",
        "wec-lmh",
        "wec-lmdh",
        "Le Mans",
        t("LMH와 LMDh 중 한 랩이 빠른 쪽은?", "LMH or LMDh over one lap?"),
      ],
    ]
      .map(
        ([id, a, b, name, title]) =>
          '<a class="grid-row" href="/simulation?track=' +
          id +
          "&car=" +
          a +
          "&vs=" +
          b +
          '&weather=25,35,50,1013,0,0#compare"><b>' +
          name +
          "</b><span>" +
          title +
          "</span>↗</a>",
      )
      .join("") +
    '<a class="grid-row" href="/strategy?track=monza&challenge=1"><b>Monza</b><span>' +
    t(
      "피트 전략 도전 · 모델 최적 기록에 얼마나 가까울까요?",
      "Pit challenge · How close can you get to the model optimum?",
    ) +
    "</span>↗</a></section>"
  );
}
export const gridCss = `
.grid-title p{max-width:72ch;line-height:1.65;margin:0;word-break:keep-all;text-wrap:pretty}
.grid-title a{white-space:nowrap}
.grid-methods{display:grid;grid-template-columns:2fr 3fr;gap:clamp(28px,6vw,94px);border-block:1px solid var(--line);padding:clamp(26px,4vw,54px) 0;scroll-margin-top:96px;line-height:1.7;word-break:keep-all;overflow-wrap:anywhere;text-wrap:pretty}
.grid-methods h2{margin:0 0 16px;font-size:clamp(22px,2.3vw,32px);letter-spacing:-.04em;line-height:1.35}
.grid-methods a{color:var(--mint);text-decoration:none;font-weight:650}
.grid-methods a:hover{text-decoration:underline}
.grid-methods p{margin:0 0 16px}
.grid-methods dl{margin:20px 0}
.grid-methods dl>div{display:grid;grid-template-columns:9em 1fr;gap:12px;border-top:1px solid var(--line);padding:14px 0;font-size:15px}
.grid-methods dd{margin:0}
@media(max-width:900px){.grid-methods{grid-template-columns:1fr}}
@media(max-width:560px){.grid-methods dl>div{grid-template-columns:1fr;gap:3px}}
.grid-example{display:flex;flex-wrap:wrap;align-items:end;gap:12px 40px;justify-content:space-between;margin-top:clamp(24px,4vw,48px)}
.grid-example h2{font-size:clamp(22px,2.5vw,34px);margin:5px 0 0;letter-spacing:-.035em}
.grid-example .grid-takeaway{margin-top:6px;font-size:15px;font-variant-numeric:tabular-nums}
.grid-choices{display:flex;align-items:center;flex-wrap:wrap;gap:6px 18px;font-size:15px}
.grid-choices a{display:inline-flex;align-items:center;min-height:44px}
.grid-lab,.grid-notes{margin:24px 0;max-width:100%;line-height:1.65;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
.grid-lab h2,.grid-notes h2{font-size:clamp(21px,3vw,32px);letter-spacing:-.035em;margin:0 0 14px}
.grid-lab summary,.grid-notes summary{font-weight:700;cursor:pointer;padding:12px 0}
.grid-row{display:grid;grid-template-columns:minmax(95px,20%) 1fr auto;align-items:center;gap:16px;padding:15px 0;border-top:1px solid var(--line);text-decoration:none;color:inherit}
a.grid-row:hover,.grid-lab a:hover,.grid-title a:not(.button),.grid-notes a{color:var(--mint)}
.grid-notes{border-block:1px solid var(--line);padding:16px 0}
.grid-notes p,.grid-lab p{margin:6px 0 12px}
.grid-list{max-height:420px;overflow:auto;overscroll-behavior:contain}
.grid-list .grid-row{grid-template-columns:1fr auto auto;gap:10px}
.grid-list .grid-row span{font-variant-numeric:tabular-nums}
.grid-notes .pill,.grid-lab .pill,.grid-actions .pill{min-height:42px;white-space:normal;cursor:pointer}
.grid-notes progress,.grid-strategy progress{accent-color:var(--mint);width:min(340px,100%);display:block}
.grid-strategy [data-plan-result] strong{font-size:clamp(18px,2vw,26px)}
.grid-strategy [data-plan-result] textarea{width:100%}
@media(max-width:640px){.grid-row{gap:8px;grid-template-columns:1fr auto}.grid-lab>.grid-row span{grid-row:2}.grid-actions{display:grid;grid-template-columns:1fr 1fr;gap:6px}.grid-actions small,.grid-actions textarea{grid-column:1/-1}.grid-list .grid-row{font-size:14px}.grid-title p{font-size:15px}.grid-notes{margin:12px 0}.grid-lab .pill{min-height:44px}.grid-strategy form>label{min-width:40%}.grid-strategy form>button{width:100%}}
html:not([data-view=pc]) .display-toggle{display:none!important}
.grid-title small,.grid-score,.grid-aero output,.grid-strategy strong,.stints{font-variant-numeric:tabular-nums}
.grid-title small,.grid-title i{color:var(--mint)}
.grid-title h1{font-size:clamp(26px,4.5vw,62px);letter-spacing:-.05em;line-height:1.2;margin:0 0 14px;word-break:keep-all;text-wrap:balance}
.grid-title i{font-size:.55em}
.grid-duel [data-ls-page]>:not(.ls-stage),.grid-duel .ls-readout>:not(.grid-score),.grid-duel figure>:not(.ls-zoombox,.kb-replay),.grid-duel .kb-sim-tabs,main .ls-panel[hidden],.grid-strategy [hidden],.ls-stage+a[hidden]{display:none!important}
.grid-duel .ls-readout:not(:has(.grid-score)) :is(.ls-lap,.ls-label){display:block!important}
.grid-duel .ls-stage{border-block:1px solid var(--line);padding:24px 0}
.grid-duel .ls-map{max-height:39vh}
.grid-links,.grid-actions,.grid-corners,.grid-strategy form,.grid-strategy fieldset:not([hidden]){display:flex;align-items:center;flex-wrap:wrap;gap:12px}
.grid-links{margin:24px 0;gap:22px;font-weight:650}
.grid-score{min-width:0;line-height:1.5;margin-block:16px}
.grid-score>div:not(.grid-ribbon){border-left:4px solid var(--team);padding-left:14px;margin-bottom:14px}
.grid-score b{display:block;font-size:clamp(22px,2.1vw,34px);letter-spacing:-.04em}
.grid-actions,.grid-corners{margin:14px 0}
.grid-actions textarea{width:100%;min-height:130px;background:var(--surface);color:var(--text)}
.grid-corners{max-height:184px;overflow:auto}
.grid-corners button{border-bottom:3px solid var(--team)}
.grid-strategy form{align-items:end;margin-bottom:20px}
.grid-strategy fieldset:not([hidden]){padding:0;border:0;min-width:0}
.grid-strategy label{display:grid;gap:6px;flex:1;min-width:108px}
.grid-strategy input,.grid-strategy select{width:100%;min-height:44px;background:var(--surface);color:var(--text);border:1px solid var(--line);border-radius:8px;padding:8px}
.stints{display:flex;gap:4px;text-align:center;margin:10px 0 20px}
.stints b{border-top:6px solid;padding:8px 0;white-space:nowrap}
.grid-aero{padding-block:18px;border-block:1px solid var(--line)}
.grid-aero input,.bop-calc input[type=range]{width:100%;accent-color:var(--mint)}
.grid-aero output{display:block;font-weight:700;white-space:pre-line}
main .kb-sim-tabs{flex-wrap:nowrap;overflow:auto}
main .kb-sim-tabs button{flex-shrink:0}
main .ls-hero .lead,main .ls-stage[hidden],main .ls-stage[hidden]~.grid-gains,main .ls-stage[hidden]~.grid-actions{display:none!important}
main .ls-hero{padding-block:12px!important;margin-bottom:16px!important}
.grid-controls>summary{font-weight:650;cursor:pointer;margin-bottom:15px;padding:14px 0;border-bottom:1px solid var(--line)}
.grid-controls[open]>form{margin-bottom:24px}
main:has(.grid-duel),main[data-grid-view],main:has(.grid-strategy){row-gap:18px}
main .ls-stage[hidden]~:is(.grid-notes,.grid-fit,.grid-library){display:none!important}
main[data-grid-view] :is(.grid-library,.grid-fit,.grid-actions,.grid-controls,.kb-sim-tabs){margin-block:0}
main[data-grid-view] .grid-fit,main[data-grid-view] .grid-library{border-top:1px solid var(--line)}
main[data-grid-view] .grid-actions [role=status]:empty{display:none}
.grid-insight b{font-size:clamp(18px,2vw,25px);line-height:1.45;letter-spacing:-.035em}
.grid-insight .fine{margin-bottom:0}
.grid-splits{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;font-variant-numeric:tabular-nums;font-size:clamp(13px,1.4vw,16px)}
.grid-splits span{border-top:3px solid var(--line);padding-top:5px}
.grid-splits span[data-best]{border-color:var(--mint);font-weight:700}
.grid-jump{background:none;border:0;padding:8px 0;color:var(--mint);font:inherit;cursor:pointer;text-align:left;text-decoration:underline;text-underline-offset:4px}
.grid-fit .grid-row strong{font-variant-numeric:tabular-nums;background:linear-gradient(90deg,color-mix(in srgb,var(--mint) 15%,transparent) var(--share),transparent 0);min-width:86px;text-align:right;padding:3px}
.grid-insight+p{padding-top:12px;border-top:1px solid var(--line)}
.grid-details>summary{font-weight:650;cursor:pointer;padding:10px 0}
main .grid-lab button,main .grid-notes button,main .grid-actions button,main .grid-strategy button{font:inherit;font-weight:650}
@media(max-width:900px){
  main[data-grid-view],main:has(.grid-duel),main:has(.grid-strategy){row-gap:10px}
  main[data-grid-view] .ls-hero{padding:0!important;margin:0!important}
  main[data-grid-view] .ls-hero h1{font-size:28px}
  main[data-grid-view] .ls-stage{gap:10px}
  main[data-grid-view] .ls-readout>.grid-score{margin:0}
  main[data-grid-view] .grid-controls>summary{padding:8px 0;margin:0}
  main[data-grid-view] .grid-controls[open]>summary{margin-bottom:12px}
  main[data-grid-view] .ls-event{margin:0}
  main[data-grid-view] .grid-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  main[data-grid-view] .grid-actions button{min-height:44px;font-size:14px}
  main[data-grid-view] .grid-actions small,main[data-grid-view] .grid-actions [role=status]{grid-column:1/-1}
  main[data-grid-view] .ls-stage:has(.grid-score) .ls-track{display:none}
  main[data-grid-view] .grid-details{grid-column:1/-1;margin:0}
  main[data-grid-view] .grid-details:not([open]) .ls-facts{display:none!important}
}
.grid-ribbon{display:flex;height:8px;gap:1px;margin-top:10px}
.grid-ribbon span{flex:1}
.grid-score small{display:block;min-height:3em}
main.kb-cmp-view .ls-readout:has(.grid-score) :is(.ls-label,.ls-lap,.ls-pole,.kb-lap-delta){display:none!important}
main.kb-cmp-view .kb-car{fill:#13bb9d!important}
@media(max-width:900px){main .ls-stage:has(.grid-score) .ls-readout{display:contents}main .ls-stage:has(.grid-score) .grid-score{grid-row:1;margin:0}.ls-stage .ls-map-wrap{min-width:0}.kb-sim-tabs{scrollbar-width:none}.ls-stage .ls-facts{margin-top:0}}

@media(max-width:900px){.grid-duel .ls-stage{gap:0}.grid-duel .ls-readout{grid-row:1}.grid-score>div:not(.grid-ribbon){display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px}.grid-links{gap:16px}.grid-duel .ls-map{max-height:32vh}.ls-stage,.ls-stage>*{min-width:0}.grid-strategy fieldset:not([hidden]){width:100%}}
`;
export function gridClient() {
  const $ = (s) => document.querySelector(s),
    all = (s) => [...document.querySelectorAll(s)];
  const t = (ko, en) => (document.documentElement.lang === "en" ? en : ko);
  const el = (tag, cls = "", txt = "") => {
    const e = document.createElement(tag);
    e.className = cls;
    e.textContent = txt;
    e.setAttribute("data-no-translate", "");
    return e;
  };
  const btn = (label, fn) => {
    const b = el("button", "pill", label);
    b.type = "button";
    b.onclick = fn;
    return b;
  };
  const stops = $(".grid-strategy [name=stops]");
  if (
    ["/simulation", "/setup", "/bop", "/strategy", "/"].includes(
      location.pathname,
    ) &&
    $("main")
  ) {
    const guide = el("details", "grid-lab");
    guide.append(
      el("summary", "", t("처음 보는 용어가 있나요?", "Motorsport glossary")),
    );
    for (const [term, ko, en] of [
      [
        "BoP",
        "차종 간 성능 차이를 줄이기 위해 무게와 출력 등을 조정하는 규정입니다.",
        "Balance of Performance adjusts weight and power across car models.",
      ],
      [
        t("다운포스", "Downforce"),
        "공기가 차를 아래로 누르는 힘입니다. 코너에서 접지력을 높이고, 설정에 따라 직선에서 공기 저항도 커집니다.",
        "Air pushes the car down for cornering grip. More downforce can add drag.",
      ],
      [
        t("스틴트", "Stint"),
        "피트에 들어가지 않고 연속으로 달리는 구간입니다. 한 번 정차하면 두 구간으로 나뉩니다.",
        "A continuous run between stops. One stop divides a race into two stints.",
      ],
      [
        t("섹터", "Sector"),
        "한 바퀴를 나눈 계측 구간입니다. S1부터 순서대로 시간을 더하면 랩타임이 됩니다.",
        "A timed part of a lap. Sector times add up to the lap time.",
      ],
      [
        t("텔레메트리", "Telemetry"),
        "주행 중 속도와 제동 등의 변화를 보여줍니다. 모델 계산값과 실측값은 구분해서 읽어 주세요.",
        "Speed and braking throughout a lap. Check whether channels are measured or simulated.",
      ],
      [
        "LMH / LMDh",
        "세계 내구 선수권 하이퍼카 클래스에 참가하는 두 가지 차량 규격입니다.",
        "Two technical rulesets in the WEC Hypercar class.",
      ],
    ]) {
      const p = el("p");
      p.append(el("b", "", term + " · "), t(ko, en));
      guide.append(p);
    }
    $("main").append(guide);
  }
  if (stops) {
    const f = stops.form,
      n = Number(f.dataset.laps);
    const status = $("[data-plan-status]"),
      result = $("[data-plan-result]");
    const share = $("[data-plan-share]");
    if (new URLSearchParams(location.search).has("challenge")) {
      const picker = $('form[action="/strategy"]');
      if (picker && f.elements.challenge)
        picker.append(f.elements.challenge.cloneNode());
      if (f.elements.challenge) {
        const back = el(
          "a",
          "",
          t("일반 전략 비교로 돌아가기", "Back to strategy comparison"),
        );
        const p = new URLSearchParams({ track: f.elements.track.value });
        if (f.elements.race) p.set("race", f.elements.race.value);
        back.href = "/strategy?" + p;
        $(".grid-strategy").after(back);
      }
    }
    if (share) {
      share.hidden = false;
      share.onclick = async () => {
        const u = new URL(location.pathname, location.origin);
        u.search = new URLSearchParams(new FormData(f));
        try {
          await navigator.clipboard.writeText(u.href);
          share.textContent = t("복사 완료", "Copied");
        } catch {
          const field = result.querySelector("textarea") || el("textarea");
          field.readOnly = true;
          field.value = u.href;
          result.append(field);
          field.select();
        }
      };
    }
    function preview(reset) {
      const two = stops.value === "2",
        min = two ? 6 : 8;
      const second = f.querySelector("fieldset");
      second.hidden = second.disabled = !two;
      if (reset) {
        f.p1.value = Math.floor(n / (two ? 3 : 2));
        f.p2.value = Math.floor((2 * n) / 3);
      }
      $("[data-min-laps]").textContent = min;
      const a = f.p1.valueAsNumber,
        b = f.p2.valueAsNumber;
      const laps = two ? [a, b - a, n - b] : [a, n - a];
      const tyres = laps.map((_, i) => f.elements["c" + i].value);
      if (result) result.hidden = true;
      status.hidden = false;
      status.textContent = laps.some((l) => !Number.isInteger(l) || l < min)
        ? t(
            "각 구간이 최소 " + min + "랩이 되도록 피트 랩을 조정하세요.",
            "Allow at least " + min + " laps per stint.",
          )
        : new Set(tyres).size < 2
          ? t(
              "타이어를 두 종류 이상 선택하세요.",
              "Choose at least two compounds.",
            )
          : laps.join(" + ") +
            " = " +
            n +
            t(
              "랩 · 버튼을 눌러 다시 계산하세요.",
              " laps · Submit to recalculate.",
            );
    }
    f.addEventListener("input", (e) => {
      if (e.target !== stops) preview(false);
    });
    stops.onchange = () => preview(true);
  }
  for (const radio of all("[name=su-cond]"))
    radio.onchange = () => {
      const w = $("#su-wet").checked ? "1" : "0",
        u = new URL(location.href);
      $(".su-form [name=wet]").value = w;
      u.searchParams.set("wet", w);
      history.replaceState(history.state, "", u);
    };
  for (const box of all(".grid-aero")) {
    const pts = JSON.parse(box.dataset.pts),
      r = box.querySelector("input"),
      base = pts[5];
    const signed = (x) => (x > 0 ? "+" : "") + x.toFixed(2);
    r.oninput = () => {
      const p = pts[r.value];
      box.querySelector("output").textContent =
        Math.round(p.s * 100) +
        "/100   ·   " +
        base.lap.toFixed(2) +
        " → " +
        p.lap.toFixed(2) +
        " s (" +
        signed(p.lap - base.lap) +
        ")\n" +
        base.vMax.toFixed(1) +
        " → " +
        p.vMax.toFixed(1) +
        " km/h (" +
        signed(p.vMax - base.vMax) +
        ")";
    };
    r.oninput();
  }
  for (const box of all(".bop-calc")) {
    const inputs = [...box.querySelectorAll("input[type=number]")];
    if (inputs.length !== 2) continue;
    inputs.forEach((x, i) => {
      const r = el("input");
      r.type = "range";
      r.min = x.min = i ? -30 : -20;
      r.max = x.max = i ? 30 : 40;
      r.value = x.value;
      r.setAttribute("aria-label", i ? "Δ kW" : "Δ kg");
      const pair = el("div");
      x.parentNode.before(pair);
      pair.append(x.parentNode, r);
      r.oninput = () => {
        x.value = r.value;
        x.dispatchEvent(new Event("input"));
      };
      x.addEventListener("input", () => {
        r.value = x.value;
        if (inputs.some((input) => !input.validity.valid || !input.value))
          box.querySelector(".bop-out").textContent = t(
            "범위 확인",
            "Out of range",
          );
      });
    });
    box.after(
      btn(t("변화량 초기화", "Reset changes"), () =>
        inputs.forEach((x) => {
          x.value = 0;
          x.dispatchEvent(new Event("input"));
        }),
      ),
    );
  }
  const home = !!$(".grid-duel");
  const takeaway = home && $(".grid-takeaway");
  const initialQuestion = takeaway && takeaway.textContent;
  const colors = ["#13bb9d", "#fa7351", "#9483ff"];
  const fmt = (x) =>
    Math.floor(x / 60) + ":" + (x % 60).toFixed(3).padStart(6, "0");
  const shelfKey = "kb-lap-library-v1";
  function readShelf() {
    const list = JSON.parse(localStorage.getItem(shelfKey) || "[]");
    if (!Array.isArray(list)) return [];
    return list
      .filter(
        (x) =>
          x &&
          typeof x.path === "string" &&
          x.path.startsWith("/simulation?") &&
          typeof x.track === "string" &&
          Array.isArray(x.rows) &&
          x.rows.length &&
          x.rows.every(
            (r) => r && Number.isFinite(r.lap) && typeof r.car === "string",
          ),
      )
      .slice(0, 20);
  }
  function library(actions, track, rows) {
    const shelf = el("details", "grid-lab grid-library"),
      status = el("p", "fine");
    const save = btn(t("기록 저장", "Save lap"), () => {
      try {
        const path = location.pathname + location.search + location.hash;
        const item = {
          path,
          track,
          rows: rows.map(({ car, lap }) => ({ car, lap })),
        };
        const next = [
          item,
          ...readShelf().filter(
            (r) =>
              r.path !== path ||
              JSON.stringify(r.rows) !== JSON.stringify(item.rows),
          ),
        ];
        localStorage.setItem(shelfKey, JSON.stringify(next.slice(0, 20)));
        draw();
        shelf.open = true;
        save.textContent = t("저장 완료", "Saved");
      } catch {
        status.textContent = t(
          "이 브라우저에서는 저장할 수 없습니다.",
          "Browser storage unavailable.",
        );
      }
    });
    const draw = () => {
      const items = readShelf();
      shelf.replaceChildren(
        el(
          "summary",
          "",
          t("내 비교 기록", "Saved laps") + " · " + items.length + "/20",
        ),
      );
      shelf.append(
        el(
          "p",
          "fine",
          t(
            "이 브라우저에 최근 20건을 보관합니다. 차이는 현재 첫 번째 머신 기준입니다. 열면 서킷, 머신과 수동 날씨로 다시 계산합니다.",
            "Last 20 saves on this browser. Differences use the current first car. Reopen to rerun the circuit, cars and manual weather.",
          ),
        ),
      );
      for (const [index, item] of items.entries()) {
        const row = el("div", "grid-row"),
          link = el("a", "", item.track + " ↗");
        link.href = item.path;
        const desc = el("span");
        for (const r of item.rows) {
          const gap = r.lap - rows[0].lap;
          desc.append(
            el(
              "div",
              "",
              r.car +
                " · " +
                fmt(r.lap) +
                (item.track === track
                  ? " (" + (gap >= 0 ? "+" : "") + gap.toFixed(3) + " s)"
                  : ""),
            ),
          );
        }
        row.append(
          link,
          desc,
          btn(t("삭제", "Remove"), () => {
            try {
              const list = readShelf();
              if (JSON.stringify(list[index]) === JSON.stringify(item))
                list.splice(index, 1);
              localStorage.setItem(shelfKey, JSON.stringify(list));
              draw();
            } catch {
              status.textContent = t(
                "삭제할 수 없습니다.",
                "Unable to remove.",
              );
            }
          }),
        );
        shelf.append(row);
      }
    };
    status.setAttribute("role", "status");
    actions.append(save, status);
    actions.after(shelf);
    try {
      draw();
    } catch {
      save.disabled = true;
      status.textContent = t(
        "기록 저장을 사용할 수 없습니다.",
        "Storage unavailable.",
      );
    }
  }
  let scan;
  function fitPanel(result) {
    const panel = el("details", "grid-lab grid-fit");
    const { car, rivals, rows } = result;
    const vs = rivals[0] || (car === "2026" ? "2025" : "2026");
    const opponent = rows[1]?.car || vs;
    const names = new Map(
      [...$("select[name=track]").options].map((o) => [o.value, o.textContent]),
    );
    const label = el("p", "fine"),
      list = el("div", "grid-list"),
      bar = el("progress");
    const summary = el("p"),
      data = [];
    const start = btn(t("전체 서킷 계산", "Run all circuits"), async () => {
      scan?.abort();
      const job = (scan = new AbortController());
      start.disabled = true;
      bar.hidden = false;
      bar.value = 0;
      data.length = 0;
      list.replaceChildren();
      summary.textContent = "";
      try {
        for (let offset = 0, total = 1; offset < total; offset += 10) {
          const p = new URLSearchParams({ car, vs, start: offset });
          const res = await fetch("/api/lapsim/fit?" + p, {
            signal: job.signal,
          });
          if (!res.ok) throw Error();
          const batch = await res.json();
          if (job.signal.aborted) return;
          total = batch.total;
          bar.max = total;
          bar.value = Math.min(offset + 10, total);
          data.push(...batch.rows);
          data.sort((a, b) => b.gain - a.gain);
          label.textContent =
            bar.value +
            " / " +
            total +
            t("개 확인 · 비교 가능 ", " checked · available ") +
            data.length;
          list.replaceChildren();
          const spread = Math.max(0.001, ...data.map((r) => Math.abs(r.gain)));
          for (const r of data) {
            const link = el("a", "grid-row");
            link.style.setProperty(
              "--share",
              (100 * Math.abs(r.gain)) / spread + "%",
            );
            link.title =
              rows[0].car +
              " " +
              fmt(r.lap) +
              " / " +
              opponent +
              " " +
              fmt(r.other);
            link.href =
              "/simulation?" +
              new URLSearchParams({
                track: r.track,
                car,
                vs,
                evo: "0",
                weather: "25,35,50,1013,0,0",
              }) +
              "#compare";
            link.append(
              el("b", "", names.get(r.track) || r.track),
              el(
                "span",
                "",
                t("직선 ", "Straight ") + Math.round(100 * r.straight) + "%",
              ),
              el(
                "strong",
                "",
                (r.gain > 0 ? "+" : "") + r.gain.toFixed(2) + "% ↗",
              ),
            );
            list.append(link);
          }
        }
        const sorted = data.slice().sort((a, b) => a.straight - b.straight);
        const n = Math.max(1, Math.floor(sorted.length / 4));
        const avg = (a) => a.reduce((sum, r) => sum + r.gain, 0) / a.length;
        summary.textContent = data.length
          ? t("직선 비중 상위 25% 평균 ", "Straight-heavy quarter ") +
            avg(sorted.slice(-n)).toFixed(2) +
            "%" +
            t(" · 하위 25% 평균 ", " · Corner-heavy quarter ") +
            avg(sorted.slice(0, n)).toFixed(2) +
            "%"
          : t("비교 가능한 서킷이 없습니다.", "No comparable tracks.");
        if (sorted.length >= 4) {
          const delta = avg(sorted.slice(-n)) - avg(sorted.slice(0, n));
          summary.textContent +=
            " · " +
            (Math.abs(delta) < 0.01
              ? t(
                  "두 유형의 평균 차이가 작습니다.",
                  "The averages are nearly identical.",
                )
              : (delta > 0
                  ? t("직선이 많은 곳에서 ", "On straighter circuits, ")
                  : t("코너가 많은 곳에서 ", "On twistier circuits, ")) +
                t("상대 성적이 ", "relative performance improves by ") +
                Math.abs(delta).toFixed(2) +
                t("%p 더 좋습니다.", " pp."));
        }
      } catch {
        if (!job.signal.aborted)
          label.textContent = t(
            "일부 결과를 가져오지 못했습니다. 다시 계산해 주세요.",
            "Incomplete results. Run again to retry.",
          );
      } finally {
        start.disabled = false;
      }
    });
    label.setAttribute("role", "status");
    bar.hidden = true;
    panel.append(
      el(
        "summary",
        "",
        t("서킷 적합도", "Circuit fit") +
          " · " +
          rows[0].car +
          " vs " +
          opponent,
      ),
      el(
        "p",
        "fine",
        t(
          "양수면 첫 머신이 상대보다 그만큼 빠릅니다. 기온 25°C, 노면 35°C, 무풍에서 세션 보정 없이 비교합니다. 직선은 곡률 반경 1km 초과 구간입니다. 서킷을 열면 보정이 포함된 LapSim 기록이 표시됩니다.",
          "Positive means a shorter lap for the first car. Air 25°C, track 35°C, still air, no session corrections. Straights have radius over 1 km. Open a circuit for the calibrated LapSim view.",
        ),
      ),
      start,
      bar,
      label,
      summary,
      list,
    );
    return panel;
  }
  function update() {
    const result = window.kbResult,
      read = $(".ls-readout");
    if (!read || !result) return;
    const { rows, speeds, corners, length, car, rivals } = result;
    const track = $(".ls-track").textContent.trim();
    const facts = read.querySelector(":scope > .ls-facts");
    if (!home && facts) {
      const fold = el("details", "grid-details");
      fold.open = !matchMedia("(max-width:900px)").matches;
      fold.append(el("summary", "", t("머신 상세 수치", "Car details")));
      facts.before(fold);
      fold.append(facts);
    }
    const mode = $("[data-ls=mode]");
    const conditions = [
      mode?.selectedOptions[0]?.textContent,
      ...all("[data-ls=air] dd").map((e) => e.textContent.trim()),
    ]
      .filter(Boolean)
      .join(" · ");
    const url = new URL(location.href);
    if (!home) {
      url.searchParams.set("track", $("select[name=track]").value);
      url.searchParams.set("car", car);
      if (result.weather) url.searchParams.set("weather", result.weather);
      else url.searchParams.delete("weather");
      for (const [i, key] of ["vs", "vs2"].entries()) {
        if (rivals[i]) url.searchParams.set(key, rivals[i]);
        else url.searchParams.delete(key);
      }
      if (url.href !== location.href)
        history.replaceState(history.state, "", url);
    }
    scan?.abort();
    for (const e of all(
      ".grid-score,.grid-actions,.grid-gains,.grid-notes,.grid-library,.grid-fit",
    ))
      e.remove();
    window.gridFrame = window.gridReset = null;
    const lines = rows.map(
      (r) =>
        r.car +
        "   " +
        fmt(r.lap) +
        "   " +
        r.vmax.toFixed(1) +
        " km/h" +
        (r.sectors
          ? "   S1–3 " + r.sectors.map((x) => Number(x).toFixed(3)).join(" / ")
          : ""),
    );
    const actions = el("div", "grid-actions");
    if (!home) {
      const garage = el("a", "pill", t("고스트 레이스", "Ghost race"));
      garage.href = "/garage?" + new URLSearchParams({track: url.searchParams.get("track"), vs: car});
      actions.append(garage);
    }
    const copy = async (b, value) => {
      try {
        await navigator.clipboard.writeText(value);
        b.textContent = t("복사 완료", "Copied");
      } catch {
        const a = el("textarea");
        a.value = value;
        a.readOnly = true;
        actions.append(a);
        a.select();
      }
    };
    const prompt = () =>
      t(
        "다음은 꽁보다 모델의 가상 랩입니다. 실측 기록과 구분하고, 구간별 차이와 최고속의 관계를 분석한 뒤 가설을 검증할 비교 조건을 제안해 주세요. 데이터에 없는 원인은 추정으로 표시해 주세요.",
        "These are simulated laps. Distinguish from measurements, explain sector and top speed differences, label hypotheses and suggest a controlled comparison.",
      ) +
      "\n" +
      track +
      "\n" +
      conditions +
      "\n" +
      lines.join("\n") +
      "\n" +
      ($(".grid-gains small")?.textContent || "") +
      "\n" +
      location.href;
    if (!home) {
      actions.append(
        btn(t("비교 링크 복사", "Copy simulation link"), (e) =>
          copy(e.currentTarget, location.href),
        ),
        btn(t("AI 질문 복사", "Copy AI prompt"), (e) =>
          copy(e.currentTarget, prompt()),
        ),
        btn("PNG", () => {
          const canvas = el("canvas");
          canvas.width = 1440;
          canvas.height = 250 + rows.length * 128;
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#0a161a";
          ctx.fillRect(0, 0, 1440, canvas.height);
          ctx.font = "bold 46px sans-serif";
          ctx.fillStyle = "#fff";
          ctx.fillText(track, 58, 85, 1300);
          rows.forEach((r, i) => {
            ctx.fillStyle = colors[i];
            ctx.fillRect(58, 140 + i * 128, 8, 92);
            ctx.font = "bold 36px sans-serif";
            ctx.fillText(r.car + "    " + fmt(r.lap), 90, 178 + i * 128, 1260);
            ctx.font = "26px sans-serif";
            ctx.fillText(
              lines[i].split(fmt(r.lap))[1],
              90,
              220 + i * 128,
              1260,
            );
          });
          ctx.fillStyle = "#ddd";
          ctx.fillText(
            "KONGBODA   /   MODEL ESTIMATE   ·   " + url.pathname + url.search,
            58,
            canvas.height - 44,
            1300,
          );
          const a = el("a");
          a.download = "kongboda-lap.png";
          a.href = canvas.toDataURL();
          a.click();
        }),
      );
      $(".ls-stage").after(actions);
      library(actions, track, rows);
      $(".grid-library").after(fitPanel(result));
      if (mode?.value !== "real")
        actions.append(
          el(
            "small",
            "fine",
            t(
              result.weather
                ? "링크에 서킷, 머신과 직접 설정한 날씨가 저장됩니다."
                : "실시간 예보는 링크에 저장되지 않습니다.",
              result.weather
                ? "Links include the circuit, cars and manual weather."
                : "Live forecasts are not saved in links.",
            ),
          ),
        );
    }
    const notes = el("section", "grid-notes");
    if (!home) {
      const ref = result.reference;
      if (ref > 0) {
        const gap = rows[0].lap - ref;
        notes.append(
          el(
            "p",
            "",
            rows[0].car +
              t(" · 실측 ", " · Recorded ") +
              fmt(ref) +
              t(" · 모델 ", " · Model ") +
              fmt(rows[0].lap) +
              " · " +
              (gap >= 0 ? "+" : "") +
              gap.toFixed(3) +
              " s (" +
              ((100 * gap) / ref).toFixed(2) +
              "%)",
          ),
        );
        if (result.corrected)
          notes.append(
            el(
              "small",
              "fine",
              t(
                "실측 기록을 보정에 사용했습니다. 이 차이로 예측 정확도를 평가할 수 없습니다.",
                "This lap was used for calibration. The gap does not measure predictive accuracy.",
              ),
            ),
          );
      } else
        notes.append(
          el(
            "p",
            "fine",
            t(
              "첫 머신의 현재 조건과 일치하는 실측 비교값이 없습니다.",
              "No matching recorded reference for the first car under these conditions.",
            ),
          ),
        );
      actions.before(notes);
    }
    if (takeaway) takeaway.textContent = initialQuestion;
    if (rows.length < 2) return;
    const board = el("section", "grid-score"),
      rank = rows.map((_, i) => i).sort((i, j) => rows[i].lap - rows[j].lap);
    for (const i of rank) {
      const r = rows[i],
        line = el("div", "", "P" + (rank.indexOf(i) + 1) + "  " + r.car);
      line.style.setProperty("--team", colors[i]);
      line.append(
        el(
          "b",
          "",
          fmt(r.lap) +
            (i === rank[0]
              ? ""
              : "  +" + (r.lap - rows[rank[0]].lap).toFixed(3)),
        ),
      );
      board.append(line);
    }
    const live = el("small");
    const [a, b] = rank.map((i) => rows[i]),
      gap = b.lap - a.lap;
    const lead =
      gap < 0.0005
        ? t(
            "두 머신의 기록이 0.001초 이내입니다.",
            "The top two are within 0.001 s.",
          )
        : t(
            a.car +
              " · " +
              b.car +
              " 대비 " +
              gap.toFixed(3) +
              "초 앞섰습니다.",
            a.car + " was " + gap.toFixed(3) + " s quicker than " + b.car + ".",
          );
    const insight = el("div", "grid-insight");
    insight.append(el("b", "", lead));
    if (a.sectors?.length && a.sectors.length === b.sectors?.length) {
      const diff = a.sectors.map((x, i) => b.sectors[i] - x);
      const best = Math.max(...diff),
        i = diff.indexOf(best);
      if (best > 0.0005) {
        if (takeaway && gap >= 0.0005) {
          takeaway.textContent = t(
            a.car + " · 한 랩에서 " + gap.toFixed(3) + "초 앞섰고, " + (i + 1) +
              "구간(S" + (i + 1) + ")에서 " + best.toFixed(3) + "초를 벌었습니다.",
            a.car + " leads by a projected " + gap.toFixed(3) + " s, gaining " +
              best.toFixed(3) + " s in sector " + (i + 1) + " alone.",
          );
        }
        const splits = el("div", "grid-splits");
        diff.forEach((x, j) => {
          const mark = el(
            "span",
            "",
            "S" + (j + 1) + " " + (x >= 0 ? "+" : "") + x.toFixed(3),
          );
          if (j === i) mark.dataset.best = "";
          splits.append(mark);
        });
        insight.append(
          el(
            "p",
            "",
            t("가장 큰 이득은 S", "Largest gain in S") +
              (i + 1) +
              t("에서 났습니다. (초, +는 이득)", " (s, + is a gain)"),
          ),
          splits,
        );
      }
    }
    const speed = a.vmax - b.vmax;
    insight.append(
      el(
        "p",
        "fine",
        t("최고속 차이 (1위 − 2위) ", "Top speed (P1 − P2) ") +
          (speed >= 0 ? "+" : "") +
          speed.toFixed(1) +
          " km/h" +
          (speed < -0.05 && gap > 0.0005
            ? t(
                " · 최고속이 낮아도 한 바퀴는 더 빨랐습니다.",
                " · The lower top speed still yielded a quicker lap.",
              )
            : ""),
      ),
    );
    if (home) $(".grid-duel").after(notes);
    else {
      const jump = btn(
        t("다른 서킷에서도 빠를까요?", "Compare across circuits"),
        () => {
          const target = $(".grid-fit");
          target.open = true;
          target.scrollIntoView({ block: "start" });
          target.querySelector("button").focus({ preventScroll: true });
        },
      );
      jump.className = "grid-jump";
      insight.append(jump);
    }
    notes.prepend(insight);
    if (!home) board.prepend(el("strong", "", track));
    board.append(live);
    read.prepend(board);
    if (!speeds?.length) return;
    const times = speeds.map((v, i) => {
      const a = [0];
      for (const x of v) a.push(a.at(-1) + 1 / Math.max(0.1, x));
      return a.map((x) => (x / a.at(-1)) * rows[i].lap);
    });
    const at = (i, f) => {
      const a = times[i],
        p = Math.min(1, Math.max(0, f)) * (a.length - 1),
        k = Math.floor(p);
      return a[k] + ((a[k + 1] ?? a[k]) - a[k]) * (p - k);
    };
    const pos = (i, s) => {
      const a = times[i];
      if (s >= a.at(-1)) return 1;
      let l = 0,
        h = a.length - 1;
      while (h - l > 1) {
        const mid = (l + h) >> 1;
        if (a[mid] < s) l = mid;
        else h = mid;
      }
      return (l + (s - a[l]) / (a[h] - a[l])) / (a.length - 1);
    };
    const ribbon = el("div", "grid-ribbon");
    ribbon.setAttribute(
      "aria-label",
      t("거리순 구간별 우세 차량 색상", "Quickest car by distance interval"),
    );
    for (let k = 0; k < 60; k++) {
      const dt = rows.map((_, i) => at(i, (k + 1) / 60) - at(i, k / 60));
      const best = dt.indexOf(Math.min(...dt)),
        band = el("span");
      band.style.background = colors[best];
      band.title = Math.round((k * length) / 60) + " m · " + rows[best].car;
      ribbon.append(band);
    }
    board.append(
      ribbon,
      el(
        "span",
        "fine",
        t("구간별 우세 · 출발 → 결승", "Quickest by segment · start → finish"),
      ),
    );
    const dots = [];
    window.gridReset = () => {
      dots.forEach((d) => d.remove());
      dots.length = 0;
      live.textContent = t(
        "한 랩 재생으로 구간별 격차를 확인하세요.",
        "Play a lap to see estimated gaps.",
      );
    };
    window.gridReset();
    window.gridFrame = (m, k) => {
      const time = k * rows[0].lap,
        f = pos(0, time);
      for (let i = 1; i < rows.length; i++) {
        if (!dots[i]?.isConnected) {
          const d = document.createElementNS(m.svg.namespaceURI, "circle");
          d.setAttribute("r", m.width * 1.55);
          d.setAttribute("fill", colors[i]);
          d.setAttribute("stroke", "white");
          d.setAttribute("stroke-width", m.width * 0.22);
          m.svg.append(d);
          dots[i] = d;
        }
        const p = m.point(pos(i, time));
        dots[i].setAttribute("cx", p.x);
        dots[i].setAttribute("cy", p.y);
      }
      const order = rank.slice().sort((a, b) => at(a, f) - at(b, f));
      live.textContent =
        t("예상 누적 차이 · ", "Estimated splits · ") +
        order
          .map(
            (i, j) =>
              rows[i].car +
              (j
                ? " +" + (at(i, f) - at(order[0], f)).toFixed(3) + " s"
                : " P1"),
          )
          .join(" / ");
      return f;
    };
    if (home) return;
    const gains = el("div", "grid-gains"),
      list = el("div", "grid-corners");
    const segs = [];
    for (const c of corners || []) {
      const f = c.s / length;
      if (!(f >= 0 && f <= 1)) continue;
      const start = Math.max(0, f - 75 / length),
        end = Math.min(1, f + 75 / length);
      const d = rows.map((_, i) => at(i, end) - at(i, start)),
        order = rank.slice().sort((a, b) => d[a] - d[b]),
        i = order[0],
        diff = d[order[1]] - d[i];
      const name = "T" + c.number + (c.letter || "");
      const b = btn(
        name + " · P" + (rank.indexOf(i) + 1) + "  −" + diff.toFixed(3) + " s",
        () => {
          const s = $(".kb-replay-seek");
          if (!s) return;
          s.value = Math.round((1000 * at(0, start)) / rows[0].lap);
          s.dispatchEvent(new Event("input"));
          const play = $(".kb-replay button");
          if (play && !/Pause|일시정지/.test(play.textContent)) play.click();
          $(".ls-map-wrap").scrollIntoView({ block: "center" });
        },
      );
      b.style.setProperty("--team", colors[i]);
      b.title = rows[i].car;
      list.append(b);
      segs.push({ name, i, diff });
    }
    if (segs.length) {
      const best = segs.sort((a, b) => b.diff - a.diff)[0];
      gains.append(
        el(
          "small",
          "",
          t(
            "코너 전후 각 75m 추정 · 2위 대비 최대 이득 ",
            "Estimated ±75 m · largest gain over second ",
          ) +
            best.name +
            " / " +
            rows[best.i].car +
            " −" +
            best.diff.toFixed(3) +
            " s",
        ),
        list,
      );
      actions.after(gains);
    }
  }
  document.addEventListener("kb-results", update);
  if (window.kbResult) update();
}
