import { homeMethods } from "./home-pitch.js";
import { lapsimF1Poles } from "./lapsim/f1-poles-data.js";

// Snapshot of the qualifying dataset at bc2bd6c. Update with f1-poles-data.js.
export const poleSnapshot = Object.fromEntries(["2025","2026"].map(year =>
  [year, Object.values(lapsimF1Poles).filter(track => track[year]?.lap > 0).length]));

export const featuredRaces = [
    ["monza","2027","2026","몬자","Monza","F1 2027 vs 2026","2027년 F1은 얼마나 빨라질까?","How quick could a 2027 F1 car be?"],
    ["spa-francorchamps","2026","wec-lmh","스파","Spa","F1 2026 vs LMH","F1과 르망 하이퍼카가 맞붙으면?","F1 against a Le Mans Hypercar?"],
    ["monte-carlo","2025","2026","모나코","Monaco","F1 2025 vs 2026","좁은 시가지에선 어느 차가 유리할까?","Which car suits tight city streets?"],
    ["le-mans","wec-lmh","wec-lmdh","르망","Le Mans","LMH vs LMDh","두 하이퍼카의 차이는 어디서 날까?","Where do the Hypercars gain time?"],
  ];
export const duelAssetPath = (track, lang) => `/assets/duel/${lang}-${track}.txt`;
export function duel(lang, page) {
  const races=featuredRaces;
  const t = (k, e) => lang === "en" ? e : k;
  const link = ([track,car,vs]) => `/simulation?track=${track}&car=${car}&vs=${vs}#compare`;
  const choices = races.map((r,i) => {
    const poles = r.slice(1,3).map(year => lapsimF1Poles[r[0]]?.[year]?.lap || 0);
    return `<a href="${link(r)}" data-pair="${t(r[3],r[4])} · ${r[5]}" data-poles="${poles}" data-preview="${duelAssetPath(r[0],lang)}" aria-current="${!i}"><b>${t(r[3],r[4])}</b><span>${t(r[6],r[7])}</span></a>`;
  }).join("");
  const guides = [
    ["LapSim","/simulation","어떤 차가 더 빠를까?","Which car is quicker?","랩타임과 구간별 속도","Lap times and speed traces"],
    ["StrategySim","/strategy?track=monza&challenge=1","지금 피트에 들어갈까?","Should I pit now?","타이어 교체 시점별 완주 시간","Race time by pit window"],
    ["SetupSim","/setup?track=monza&wet=1","비가 오면 무엇을 바꿀까?","What changes in the rain?","윙 각도와 차고 조절","Wing and ride height adjustments"],
    ["BoPSim","/bop","제조사별 성능은 어떻게 맞출까?","How are manufacturers balanced?","무게와 출력에 따른 기록 변화","Weight and power effects"],
    ["Garage","/garage","내가 만든 차로 달린다면?","How fast is my own design?","차 설계와 고스트 레이스","Car design and ghost races"],
    ["Racing","/racing","다음 경기는 언제일까?","When is the next race?","경기 일정과 결과","Calendar and results"],
  ].map(([name,path,k,e,ko,en])=>`<a href="${path}"><small>${name}</small><strong>${t(k,e)} ↗</strong><span>${t(ko,en)}</span></a>`).join("");
  return `<div class="race-cover" data-no-translate>
    <section class="grid-title">
      <h1>${t("알고 보면,<br>더 재밌는 레이스.","See more<br>in every lap.")}</h1>
      <p>${t("꽁보다는 실제 경기 기록을 바탕으로 F1과 내구 레이스를 시뮬레이션합니다. 두 차가 어디서 시간을 벌었는지 한 바퀴를 따라가 보세요.","Kongboda simulates Formula 1 and endurance racing using real race data. Follow two cars around a lap to see where each gains time.")}</p>
      <div class="grid-choices"><a class="button primary" href="${link(races[0])}">${t("직접 비교하기","Compare cars")} ↗</a><a href="/ai">${t("내 AI에 연결하기","Connect your AI")} ↗</a></div>
      <a href="#how-it-works">${t("꽁보다의 뜻과 분석 방식","Our name and methods")} ↓</a>
    </section>
    <div role="group" id="what-if" aria-label="${t("대결 선택","Choose a matchup")}">${choices}</div>
    <section class="race-screen">
      <small>${t("예시 대결 · 모델 예측","EXAMPLE · MODEL PROJECTION")}</small>
      <h2>${t("몬자","Monza")} · F1 2027 vs 2026</h2>
      <p class="grid-takeaway" role="status">${t("두 차의 랩타임을 계산하고 있습니다…","Calculating both laps…")}</p>
      <div class="grid-duel">${page}</div>
    </section>
  </div>
  <div class="race-guide" data-no-translate>
    <div class="race-recent" hidden></div>
    <div class="gp-invite"><a href="/grand-prix">${t("나만의 가상 그랑프리","Your virtual Grand Prix")} ↗</a><span>${t("한 서킷에서 최대 6대가 달립니다.","Race up to six cars on one circuit.")}</span><a href="/grand-prix?preset=eras">${t("역대 F1 대결","F1 through time")} ↗</a></div>
    <h2>${t("어떤 장면이 궁금하세요?","What caught your eye?")}</h2>
    <div class="race-tools">${guides}</div>
    <section class="race-question">
      <div><small>${t("오늘의 모터스포츠 질문","Today's motorsport question")}</small>
      <h2>${t("몬자에서는 왜 리어 윙을 얇게 쓸까요?","Why run a flatter rear wing at Monza?")}</h2></div>
      <div><p>${t("리어 윙을 눕히면 공기 저항이 줄어 직선에서 더 빨라집니다. 대신 차를 노면으로 누르는 힘도 약해져 코너에서는 손해를 볼 수 있어요. 긴 직선이 많은 몬자에서는 직선에서 버는 시간이 더 클 수 있습니다.","A flatter wing reduces drag on the straights but produces less downforce in corners. At Monza, the long straights can make the time saved there worth the loss in the turns.")}</p>
      <a href="/setup?track=monza">${t("몬자 셋업 살펴보기","Explore Monza setup")} ↗</a> <a href="/ai">${t("내 AI로 질문하기","Ask your AI")} ↗</a></div>
    </section>
  </div>${homeMethods(lang)}
  <section class="race-sources" data-no-translate><h2>${t("기록을 읽을 때","Reading the numbers")}</h2>
  <p class="fine">${t("F1 예선 기록 · 수록 서킷","F1 qualifying · circuits covered")} · 2025 (${poleSnapshot[2025]}) · 2026 (${poleSnapshot[2026]})<br><a href="https://github.com/MisterKinn/f1-data-analyst/commit/bc2bd6c">TracingInsights · ${t("자료 반영일","Dataset snapshot")} 2026-12-05 ↗</a></p>
  <p>${t("위 대결은 실제 경기 결과가 아닙니다. 실제 예선 기록으로 보정한 모델의 예측이며, 노면 온도와 타이어 등 주행 조건에 따라 달라집니다. WEC 성능 균형 추정값은 공식 발표 수치와 구분해 보세요.","These matchups are model projections calibrated against qualifying laps. Track temperature and tyres can change the result. WEC balance estimates are separate from published figures.")}</p>
  <a href="/simulation?track=monza#method">${t("랩타임 계산 근거","Lap time methodology")} ↗</a> <a href="/story">${t("데이터와 분석 방식","Data and methods")} ↗</a></section>`;
}
export const gridCss = `
.lap-review,.lap-recap{border-top:1px solid var(--line);padding:4px 0}
.lap-recap{padding-top:16px}
.lap-review summary{min-height:44px;box-sizing:border-box}
.lap-charts{display:grid;grid-template-columns:1fr 2fr;align-items:center;gap:8px}
.lap-charts canvas{width:100%;min-width:0;background:#0b1417;border-radius:10px}
.lap-charts canvas:only-child{grid-column:1/-1}
.lap-charts canvas:last-child{cursor:crosshair}
.lap-review input[type=range]{width:100%;margin:0;height:40px;accent-color:var(--mint)}
.lap-values,.lap-probe{display:flex;gap:8px 20px;flex-wrap:wrap;align-items:center;font-variant-numeric:tabular-nums}
.lap-values span{padding-left:8px}
.lap-review .lap-sectors{width:100%;min-width:0;font-size:clamp(12px,2vw,16px)}
.lap-review .lap-sectors :is(td,th){text-align:right;padding:8px 2px}
.lap-review .lap-sectors :first-child{text-align:left}
.lap-probe{justify-content:space-between}
.lap-probes{margin-block:12px}
.lap-axis{position:relative;height:10px;background:var(--line);margin:6px 0 14px}
.lap-axis:after{content:"";position:absolute;left:50%;height:14px;top:-2px;border-left:1px solid currentColor}
.lap-axis i{position:absolute;height:100%}
@media(max-width:600px){.lap-charts{grid-template-columns:1fr}.lap-charts canvas:first-child:not(:only-child){height:135px;object-fit:contain}.lap-values{display:grid;font-size:14px}}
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
.race-cover,.race-guide,.race-sources{word-break:keep-all;overflow-wrap:anywhere;line-height:1.6}
.race-cover{display:grid;grid-template-columns:38% minmax(0,1fr);column-gap:6%;align-items:start;grid-template-rows:auto 1fr;padding:22px 0 32px}
.race-cover .grid-title h1{font-size:clamp(38px,4.5vw,68px);line-height:1.13;margin-bottom:22px}
.race-cover .grid-title p{font-size:clamp(16px,1.35vw,20px);max-width:36ch}
.race-cover .grid-title>a{font-size:14px}
.race-cover .grid-choices{margin:22px 0 10px}
.race-cover #what-if{margin-top:32px;display:grid;grid-column:1;gap:0}
.race-cover #what-if a{display:grid;grid-template-columns:5em 1fr;align-items:center;padding:18px 8px;text-decoration:none;color:inherit;border-top:1px solid var(--line);font-size:16px}
.race-cover #what-if a[aria-current=true],.race-cover #what-if a:hover{color:var(--mint);border-color:var(--mint)}
.race-cover #what-if b:before{content:"";display:inline-block;width:6px;height:6px;margin-right:10px;border:1px solid;border-radius:50%}
.race-cover #what-if [aria-current=true] b:before{background:currentColor}
.race-cover #what-if a:focus-visible{outline:2px solid var(--mint);outline-offset:-3px}
.race-cover #what-if a[data-pending]{text-decoration:underline;text-underline-offset:5px;cursor:progress}
.race-cover .grid-retry{display:inline-flex;align-items:center;min-height:44px;margin-inline-start:8px;color:var(--mint)}
.race-screen{grid-area:1/2/3/3;min-width:0}
.race-screen>small,.race-guide small{color:var(--mint);font-weight:700;letter-spacing:.045em}
.race-screen h2,.race-guide h2,.race-sources h2{font-size:clamp(24px,2.35vw,36px);letter-spacing:-.04em;line-height:1.26;margin:6px 0 10px}
.grid-takeaway{font-variant-numeric:tabular-nums;margin:0 0 14px;min-height:1.6em}
.race-screen .grid-duel .ls-stage{display:grid;grid-template-columns:minmax(0,1fr);gap:8px;padding:12px 0}
.race-screen .grid-duel .ls-readout{display:contents}
.race-screen .grid-duel .grid-score{display:grid;grid-template-columns:1fr 1fr;grid-row:1;gap:6px 16px;margin:0}
.race-screen .grid-score>div:not(.grid-ribbon){margin:0;padding-left:10px;display:block;font-size:14px}
.race-screen .grid-score b{font:700 clamp(17px,1.65vw,26px)/1.45 ui-monospace,monospace;letter-spacing:-.055em}
.race-screen .grid-score :is(small,.grid-ribbon){grid-column:1/-1;margin:0;min-height:0}
.race-screen .grid-duel .ls-map{max-height:32vh}
.race-screen .grid-notes{margin:12px 0 0;font-size:14px}
.race-share{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-top:14px}
.race-share .pill,.race-preview .pill{min-height:44px;font:inherit;cursor:pointer}
.race-preview{width:min(540px,94vw);max-height:94dvh;box-sizing:border-box;padding:18px;border:1px solid var(--line);border-radius:14px;color:var(--text);background:var(--surface);overflow:auto}
.race-preview::backdrop{background:#000b}
.race-preview canvas{display:block;width:100%;height:auto;margin:12px auto;max-width:58vh}
.race-preview-heading{display:flex;align-items:center;justify-content:space-between;gap:12px}
.race-preview a{display:inline-flex;align-items:center;text-decoration:none}
.race-preview input{width:100%;font:inherit}
.race-screen .grid-insight p{margin:6px 0}
.race-screen .grid-duel[aria-busy=true]{opacity:.4;pointer-events:none}
.race-guide{border-top:1px solid var(--line);padding:38px 0}
.race-tools{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));column-gap:4%;margin:28px 0 44px}
.race-tools a{border-top:1px solid var(--line);padding:20px 0;display:grid;gap:4px;text-decoration:none;color:inherit}
.race-tools a:hover strong{color:var(--mint)}
.race-tools strong{font-size:clamp(17px,1.45vw,22px);letter-spacing:-.035em}
.race-tools span{font-size:15px}
.race-question{display:grid;grid-template-columns:2fr 3fr;gap:6vw;border-top:1px solid var(--line);padding-top:42px}
.race-question p,.race-sources p{margin:0 0 14px}
.race-question a,.race-sources a{display:inline-block;margin-right:18px;color:var(--mint);font-weight:650}
.race-sources{padding:16px 0 32px}
.gp-invite{display:flex;align-items:center;flex-wrap:wrap;gap:12px 24px;padding-bottom:24px;margin-bottom:28px;border-bottom:1px solid var(--line)}
.gp-invite a{color:var(--mint);font-weight:700;text-decoration:none;padding:10px 0}
.gp-invite a:first-child{font-size:clamp(21px,2vw,26px)}
.gp-invite span{flex:1 1 240px}
.race-recent:not([hidden]){display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;padding-bottom:18px;margin-bottom:22px;border-bottom:1px solid var(--line)}
.race-recent a{color:var(--mint);overflow-wrap:anywhere}
.race-recent button,.race-screen summary{min-height:44px;cursor:pointer;line-height:1.6}
@media(max-width:960px){
 .race-cover{display:block;padding:4px 0 14px}
 .race-cover .grid-title h1{font-size:clamp(36px,7vw,52px);margin-bottom:12px}
 .race-cover .grid-title p{max-width:54ch}
 .race-cover .grid-choices{margin:14px 0 6px}
 .race-cover #what-if{grid-template-columns:repeat(4,1fr);margin:24px 0 14px}
 .race-cover #what-if a{display:grid;grid-template-columns:1fr;place-items:center;min-height:48px;text-align:center;padding:4px 0;border-top-width:2px}
 .race-screen .kb-replay :is(button,select,input){min-height:44px;min-width:44px;font-size:16px}
 .race-screen .kb-replay input{flex-basis:100%;margin:0}
 .race-preview .race-share>*{flex:1 1 auto;justify-content:center}
 .race-screen .race-share button{width:100%}
 .race-cover #what-if span{position:absolute;clip-path:inset(50%);width:1px;height:1px;overflow:hidden}
 .race-cover #what-if b:before{display:none}
 .race-screen .grid-score b{font-size:clamp(14px,3.7vw,20px)}
 .race-screen .grid-duel .grid-score{gap:6px}
 .race-question,.race-tools{grid-template-columns:1fr;gap:0}
 .race-tools a{grid-template-columns:7em 1fr;padding:14px 0;align-items:baseline}
 .race-tools span{grid-column:2}
 .race-guide{padding:22px 0}
}
@media(max-width:480px){.race-tools a{display:block}.race-tools strong{display:block}.race-cover .grid-choices{gap:10px;font-size:14px}.race-screen .grid-score b{overflow-wrap:normal;white-space:normal}}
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
.race-screen .grid-duel .ls-stage:not(:has(.grid-score))::before{content:"";display:block;height:114px;background:linear-gradient(var(--line),var(--line)) left 90%/100% 6px no-repeat;border-inline-start:3px solid var(--line)}
.grid-duel .ls-stage{border-block:1px solid var(--line);padding:24px 0}
.grid-duel .ls-map{max-height:39vh}
.grid-actions,.grid-corners,.grid-strategy form,.grid-strategy fieldset:not([hidden]){display:flex;align-items:center;flex-wrap:wrap;gap:12px}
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
export function gridClient(lapReview, sectorTrace, bindMatchups) {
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
  const recentKey = "kb:last-comparison:1";
  let showRecent, picked = false;
  if (home) {
    const stage = $(".grid-duel"), choices = all("#what-if a[data-pair]");
    const recent = $(".race-recent");
    showRecent = () => {
      recent.hidden = true;
      try {
        const item = JSON.parse(localStorage.getItem(recentKey));
        if (!item || typeof item.label !== "string" || typeof item.track !== "string" || !/^[\w-]+$/.test(item.track) ||
            !Array.isArray(item.cars) || item.cars.length < 2 || item.cars.length > 3 ||
            !item.cars.every(id => typeof id === "string" && /^[\w-]+$/.test(id))) return;
        const p = new URLSearchParams({track:item.track,car:item.cars[0],vs:item.cars[1]});
        if (item.cars[2]) p.set("vs2",item.cars[2]);
        const featured = choices.find(choice => new URL(choice.href).search === "?"+p);
        const localTrack = $("select[name=track] option[value='"+item.track+"']")?.textContent;
        const sameLanguage = item.lang ? item.lang === document.documentElement.lang :
          /[가-힣]/.test(item.label) === (document.documentElement.lang === "ko");
        const label = featured?.dataset.pair || (sameLanguage ? item.label :
          (localTrack || item.track)+" · "+item.cars.map(id=>/^\d{4}$/.test(id) ? "F1 "+id : id.toUpperCase()).join(" vs "));
        const link = el("a","",t("최근 비교 이어보기","Resume comparison")+" · "+label+" ↗");
        link.href = "/simulation?"+p+"#compare";
        recent.replaceChildren(link,btn(t("이 기기에서 지우기","Forget on this device"), () => {
          try { localStorage.removeItem(recentKey); recent.hidden = true; }
          catch { recent.textContent = t("기기 저장소에 접근할 수 없습니다.","Device storage unavailable."); }
        }));
        recent.hidden = false;
      } catch { /* Browsing without storage is supported. */ }
    };
    showRecent();
    window.addEventListener("pageshow",showRecent);
    const daily = [
      null,
      [t("먼저 피트에 들어가면 왜 앞설 수 있을까요?","How can pitting first win a position?"),
       t("상대가 낡은 타이어로 달리는 동안 새 타이어로 격차를 줄이는 전략을 언더컷이라고 합니다. 피트에서 나온 뒤 앞차에 막히면 이득이 사라질 수 있어요.","An undercut uses fresh tyres to close the gap while a rival stays out on worn tyres. Traffic after the stop can cancel that advantage."),
       "/strategy?track=monza&challenge=1",t("피트 시점 바꿔보기","Try a different pit lap")],
      [t("최고 속도가 높아도 한 바퀴가 느릴 수 있을까요?","Can the faster car on the straight lose the lap?"),
       t("직선에서 번 시간보다 제동과 코너에서 잃은 시간이 크면 그렇습니다. 스파에서 두 차의 속도 그래프를 따라가 보세요.","Time lost under braking and in corners can outweigh a straight-line advantage. Follow both speed traces at Spa."),
       choices[1].href,t("스파에서 비교하기","Compare at Spa")],
      [t("비가 오면 왜 제동을 일찍 시작할까요?","Why brake earlier in the wet?"),
       t("젖은 노면에서는 타이어가 낼 수 있는 제동력이 줄어듭니다. 같은 속도로 코너에 진입하려면 더 긴 거리가 필요해요.","Wet tyres have less grip on a soaked track than slicks on a dry one. Slowing to the same corner entry speed takes more distance."),
       "/setup?track=monza&wet=1",t("우천 셋업 살펴보기","Explore a wet setup")],
    ];
    const today = daily[Math.floor((Date.now()+9*3600000)/86400000)%daily.length];
    if (today) {
      const link = $(".race-question a");
      $(".race-question h2").textContent = today[0];
      $(".race-question p").textContent = today[1];
      link.href = today[2];
      link.textContent = today[3]+" ↗";
    }
    bindMatchups(stage, choices, url => window.kbHomeRace(url), {
      available: () => !!window.kbHomeRace,
      pending(choice) {
        takeaway.textContent = choice.dataset.pair + " · " + initialQuestion;
      },
      ready(choice) {
        picked = true;
        $(".race-screen h2").textContent = choice.dataset.pair;
        $(".grid-choices .primary").href = choice.href;
      },
      failed(choice) {
        takeaway.textContent = choice.dataset.pair + " · " + t("대결을 불러오지 못했습니다.", "Could not load this matchup.");
        const retry = el("button", "pill grid-retry", t("다시 시도", "Try again"));
        retry.type = "button";
        retry.onclick = () => { choice.focus({preventScroll:true}); choice.click(); };
        const link = el("a", "grid-retry", t("비교 화면 열기", "Open comparison"));
        link.href = choice.href;
        takeaway.append(retry, link);
      }
    });
  }
  const colors = ["#13bb9d", "#fa7351", "#9483ff"];
  // Match the replay's path order and the 60 distance intervals on its timing strip.
  function racePoster(title, rows, rank, bands, qr) {
    const canvas = el("canvas");
    canvas.width = canvas.height = 1200;
    const c = canvas.getContext("2d");
    const ink = "#f2f5f6", mint = "#00d6bc", muted = "#a6b2b8";
    const text = (value, x, y, size, color = ink, width = 1072, mono = false) => {
      c.fillStyle = color;
      c.font = "bold " + size + "px " + (mono ? "ui-monospace, monospace" : "sans-serif");
      c.fillText(value, x, y, width);
    };
    const rect = (x,y,w,h,color) => { c.fillStyle = color; c.fillRect(x,y,w,h); };
    rect(0,0,1200,1200,"#0a0e10");
    const logo = $('img[src*="/assets/brand-mark.svg"]');
    if (logo?.naturalWidth) c.drawImage(logo,64,46,240,80);
    else text("KONGBODA",64,100,38,mint);
    c.textAlign = "right";
    text(t("가상 대결  /  모델 예측","VIRTUAL LAP  /  MODEL ESTIMATE"),1136,98,28,muted);
    c.textAlign = "left";
    rect(64,150,1072,2,"#314044");
    const [track,pair] = title.split(" · ");
    text(track,64,239,70,ink,534);
    c.textAlign = "right";
    text(pair || "",1136,231,36,muted,490,true);
    c.textAlign = "left";
    const paths = all("svg.ls-map > g:first-of-type > path");
    const bounds = paths.map(p => p.getBBox());
    const x = Math.min(...bounds.map(b=>b.x)), y = Math.min(...bounds.map(b=>b.y));
    const w = Math.max(...bounds.map(b=>b.x+b.width))-x;
    const h = Math.max(...bounds.map(b=>b.y+b.height))-y;
    if (!(w>0 && h>0)) throw new Error("Missing circuit");
    const scale = Math.min((qr?650:970)/w,346/h);
    c.save();
    c.translate((qr?410:600)-(x+w/2)*scale,466-(y+h/2)*scale);
    c.scale(scale,scale);
    c.lineWidth = 10/scale;
    c.lineJoin = c.lineCap = "round";
    c.strokeStyle = ink;
    for (const path of paths) c.stroke(new Path2D(path.getAttribute("d")));
    const start = paths[0].getPointAtLength(0);
    c.beginPath();
    c.arc(start.x,start.y,14/scale,0,2*Math.PI);
    c.fillStyle = mint;
    c.fill();
    c.restore();
    if(qr){
      const size=qr.getModuleCount(), cell=Math.floor(328/(size+8)), side=(size+8)*cell;
      const left=1136-side,top=466-Math.floor(side/2);
      rect(left,top,side,side,"#fff");
      for(let i=0;i<size;i++)for(let j=0;j<size;j++)if(qr.isDark(i,j))
        rect(left+(j+4)*cell,top+(i+4)*cell,cell,cell,"#000");
    }
    rank.forEach((idx,i) => {
      const width=1104/rank.length,left = 64+i*width, row = rows[idx];
      rect(left,704,7,107,colors[idx]);
      text("P"+(i+1)+"   "+row.car,left+22,734,30,ink,width-60);
      const three = rank.length===3;
      text(fmt(row.lap),left+22,three?783:803,three?44:58,ink,three?width-40:width*.51,true);
      if (i) text("+"+(row.lap-rows[rank[0]].lap).toFixed(3),left+(three?22:width*.61),three?821:800,32,muted,width*.31,true);
    });
    bands.forEach((i,k)=>rect(64+k*1072/bands.length,850,1072/bands.length-2,16,colors[i]));
    const sectors=rank.slice(0,2).map(i=>rows[i].sectors);
    let summary="";
    if(sectors.length===2 && sectors.every(s=>s?.length===3)){
      const gaps=sectors[1].map((x,i)=>x-sectors[0][i]),best=Math.max(...gaps);
      if(best>=.0005)summary="P1  ·  S"+(gaps.indexOf(best)+1)+"   "+best.toFixed(3)+t("초 획득"," s gained");
    }
    text(t("구간별 우세  ·  출발 → 결승","Quickest by segment  ·  start → finish"),64,906,25,muted,520);
    if(summary)text(summary,640,906,26,ink,488);
    const [a,b] = rank.map(i=>rows[i]);
    if (a.sectors?.length===3 && b?.sectors?.length===3) {
      text(t("구간별 기록 차이","Sector gaps"),64,971,27,muted);
      a.sectors.forEach((time,i)=>{
        const delta = b.sectors[i]-time;
        const leader = Math.abs(delta)<0.0005 ? 0 : delta>0 ? 1 : 2;
        text("S"+(i+1)+"   "+(leader ? "P"+leader+"  "+Math.abs(delta).toFixed(3)+" s" : "="),
          64+i*365,1036,33,leader ? colors[rank[leader-1]] : ink,342,true);
      });
    } else {
      text(t("최고 속도","Top speed"),64,971,27,muted);
      rank.forEach((idx,i)=>text("P"+(i+1)+"   "+rows[idx].vmax.toFixed(1)+" km/h",64+i*1104/rank.length,1036,34,colors[idx],1104/rank.length-32,true));
    }
    rect(64,1082,1072,2,"#314044");
    text("kongboda-motorsports.vercel.app",64,1150,30,ink);
    if(qr)text(t("QR로 조건 다시 열기","Scan to replay"),802,1150,26,mint,335);
    return canvas;
  }

  function shareRace(notes, rows, rank, bands, lapLink, lapTitle) {
    const controls = el("div","race-share");
    const status = el("span","fine");
    status.setAttribute("role","status");
    const open = btn(lapLink?t("결과 카드 · PNG","Result card · PNG"):t("대결 결과 공유","Share matchup"), async () => {
      open.disabled = true;
      status.textContent = "";
      try {
        const link = new URL(lapLink || $(".grid-choices .primary").href);
        const title = lapTitle || $(".race-screen h2").textContent;
        let qr;
        try{
          const {qrcode}=await import("/assets/qr.js");
          const code=qrcode(0,"M");
          code.addData(link.href);code.make();qr=code;
        }catch{status.textContent=t("QR을 불러오지 못했습니다. 비교 링크를 복사해 주세요.","QR unavailable. Copy the comparison link instead.");}
        if(!open.isConnected)return;
        const canvas = racePoster(title,rows,rank,bands,qr);
        const blob = await new Promise(resolve=>canvas.toBlob(resolve,"image/png"));
        if (!blob || !open.isConnected) throw new Error("Export unavailable");
        const dialog = el("dialog","race-preview");
        const heading = el("div","race-preview-heading");
        dialog.setAttribute("aria-label",title);
        heading.append(el("strong","",title),btn(t("닫기","Close"),()=>dialog.close()));
        const tools = el("div","race-share");
        const feedback = el("span","fine");
        feedback.setAttribute("role","status");
        const save = el("a","button primary",t("PNG 저장","Save PNG"));
        save.download = "kongboda-"+link.searchParams.get("track")+".png";
        save.href = URL.createObjectURL(blob);
        dialog.addEventListener("close",()=>{ URL.revokeObjectURL(save.href); dialog.remove(); },{once:true});
        tools.append(save);
        if (navigator.share && navigator.canShare && typeof File === "function") {
          const files = [new File([blob],save.download,{type:blob.type})];
          if (navigator.canShare({files})) tools.append(btn(t("이미지 공유","Share image"),async()=>{
            try { await navigator.share({files,title}); }
            catch (err) { if (err.name!=="AbortError") feedback.textContent=t("PNG로 저장해 주세요.","Please save the PNG."); }
          }));
        }
        tools.append(btn(t("비교 링크 복사","Copy comparison link"),async()=>{
          try { await navigator.clipboard.writeText(link.href); feedback.textContent=t("링크를 복사했습니다.","Link copied."); }
          catch {
            const input = dialog.querySelector("input") || el("input");
            input.readOnly = true;
            input.value = link.href;
            dialog.append(input);
            input.select();
          }
        }));
        canvas.setAttribute("aria-label",title+" · "+rows.map(r=>r.car+" "+fmt(r.lap)).join(" / "));
        if(!qr)feedback.textContent=status.textContent;
        dialog.append(heading,canvas,tools,feedback);
        document.body.append(dialog);
        dialog.showModal();
      } catch { status.textContent=t("이미지를 만들지 못했습니다. 다시 시도해 주세요.","Could not create the image. Please retry."); }
      finally { open.disabled = false; }
    });
    controls.append(open,status);
    notes.prepend(controls);
  }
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
            "이 브라우저에 최근 20건을 보관합니다. 차이는 현재 첫 번째 차 기준입니다. 열면 서킷, 차와 수동 날씨로 다시 계산합니다.",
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
          "양수면 첫 번째 차가 상대보다 그만큼 빠릅니다. 기온 25°C, 노면 35°C, 무풍에서 세션 보정 없이 비교합니다. 직선은 곡률 반경 1km 초과 구간입니다. 서킷을 열면 보정이 포함된 LapSim 기록이 표시됩니다.",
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
      fold.append(el("summary", "", t("차 상세 수치", "Car details")));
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
      if(rows.length>1)actions.append(btn(t("다른 차로 재대결","Change rival"),()=>{
        $(".grid-controls")?.dispatchEvent(new Event("lap-rematch"));
      }));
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
        ...(!result.partial&&!result.modified?[]:[btn("PNG", () => {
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
        })]),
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
                ? "링크에 서킷, 차와 직접 설정한 날씨가 저장됩니다."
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
              "첫 번째 차의 현재 조건과 일치하는 실측 비교값이 없습니다.",
              "No matching recorded reference for the first car under these conditions.",
            ),
          ),
        );
      actions.before(notes);
    }
    const traces=speeds.map((v,i)=>sectorTrace(v,rows[i],result.road));
    const card=(rank,bands)=>{
      if(home||result.partial||result.modified)return;
      const link=new URL("/simulation",location.origin);
      for(const key of ["track","car","vs","vs2","weather","evo"])if(url.searchParams.get(key))link.searchParams.set(key,url.searchParams.get(key));
      if(rows.length>1)link.hash="compare";
      shareRace(actions,rows,rank,bands,link.href,track);
    };
    if(!home)lapReview(notes,result,t,el,btn,colors,traces);
    if (rows.length < 2) {
      card([0],[]);
      if (takeaway) takeaway.textContent = t("이 조건에서 두 차를 비교할 수 없습니다.", "Comparison unavailable under these conditions.");
      return;
    }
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
            "두 차의 기록이 0.001초 이내입니다.",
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
    if (!home) insight.append(el("b", "", lead));
    if (takeaway) takeaway.textContent = lead;
    if (a.sectors?.length && a.sectors.length === b.sectors?.length) {
      const diff = a.sectors.map((x, i) => b.sectors[i] - x);
      const best = Math.max(...diff),
        i = diff.indexOf(best);
      if (best > 0.0005) {
        if (takeaway && gap >= 0.0005) {
          takeaway.textContent = t(
            (/^\d{4}/.test(a.car) ? "F1 " : "") + a.car + " · 한 랩에서 " + gap.toFixed(3) + "초 앞섰고, " + (i + 1) +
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
    const selectedPair = home && $("#what-if [aria-current=true]");
    const circuit = home ? new URL(selectedPair.href).searchParams.get("track") : url.searchParams.get("track");
    if ((!home && location.pathname === "/simulation") || picked) {
      try {
        localStorage.setItem(recentKey,JSON.stringify({
          track:circuit,cars:[car,...rivals],lang:document.documentElement.lang,label:home ? selectedPair.dataset.pair : track+" · "+rows.map(r=>r.car).join(" vs ")
        }));
        picked = false;
        showRecent?.();
      } catch { /* Comparisons still work without storage. */ }
    }
    if (home) {
      const refs = selectedPair.dataset.poles.split(",").map((v,i) => Number(v) || result.wecLaps?.[i]);
      const detail = el("details","grid-reference");
      detail.append(el("summary","",t("실측 기록과 비교","Compare with recorded laps")));
      refs.forEach((lap,i) => {
        if (!lap || !rows[i]) return;
        const gap = (Math.round(rows[i].lap*1000) - Math.round(lap*1000))/1000;
        detail.append(el("p","",rows[i].car+t(" · 실측 "," · Recorded ")+fmt(lap)+t(" · 모델 "," · Model ")+fmt(rows[i].lap)+" ("+(gap>0?"+":"")+gap.toFixed(3)+" s)"));
      });
      detail.append(el("p","fine",refs.some(Boolean)
        ? t("같은 시즌과 서킷의 F1 예선 폴 또는 WEC 최고 랩이 있는 차만 표시합니다. 모델 보정에 쓰인 기록이 포함돼 있어 차이를 예측 정확도로 해석할 수 없습니다.","Only cars with a matching F1 pole or WEC best lap are shown. Some laps informed calibration, so gaps do not measure predictive accuracy.")
        : t("이 조합에 해당하는 실측 기록이 없습니다.","No matching recorded laps for this pairing.")));
      notes.append(detail);
      $(".grid-duel").after(notes);
    }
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
    const times = traces;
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
    const bands = [];
    for (let k = 0; k < 60; k++) {
      const dt = rows.map((_, i) => at(i, (k + 1) / 60) - at(i, k / 60));
      const best = dt.indexOf(Math.min(...dt)),
        band = el("span");
      band.style.background = colors[best];
      bands.push(best);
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
    if (home && rows.length === 2) shareRace(notes, rows, rank, bands);
    card(rank,bands);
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
