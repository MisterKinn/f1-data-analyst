import { usageClient } from "./usage.js";
import { runTools } from "./run-tools.js";
const terms = {
  lap: [
    "랩타임",
    "Lap time",
    "한 바퀴에 걸린 시간입니다. 1:21.786은 1분 21초 786을 뜻합니다.",
    "Time for one lap. 1:21.786 means one minute and 21.786 seconds.",
  ],
  gap: [
    "격차",
    "Gap",
    "기준 차가 1분 20초일 때 +0.300은 0.3초 늦게 도착했다는 뜻입니다.",
    "With a reference lap of 1:20, +0.300 means 0.3 seconds slower.",
  ],
  pole: [
    "폴 포지션",
    "Pole position",
    "출발 그리드의 첫 자리입니다. 예선 1위와 페널티 적용 후 출발 순위는 다를 수 있습니다.",
    "First grid spot. Penalties can put a different driver there after qualifying.",
  ],
  ghost: [
    "고스트 레이스",
    "Ghost race",
    "같은 트랙 위에 각자의 주행을 겹쳐 봅니다. 앞차를 따라가며 공기 저항을 줄이거나 길을 막는 효과는 없습니다.",
    "Independent laps are overlaid. Cars cannot block each other or gain a slipstream.",
  ],
  stint: [
    "스틴트",
    "Stint",
    "피트에 들어가기 전까지 이어서 달리는 구간입니다. 길게 달릴 때 타이어 마모로 잃는 시간과 정차 시간을 비교해 보세요.",
    "A run between stops. Compare time lost on worn tyres with time spent stopping.",
  ],
  undercut: [
    "언더컷",
    "Undercut",
    "앞차보다 먼저 타이어를 바꿔 새 타이어로 시간을 벌고 순위를 뒤집는 전략입니다.",
    "Stopping before a rival to gain enough time on fresh tyres to get ahead.",
  ],
  down: [
    "다운포스",
    "Downforce",
    "공기가 차를 노면 쪽으로 누르는 힘입니다. 윙 각도를 키우면 코너에서 유리해져도 직선에서 공기 저항이 커질 수 있습니다.",
    "Air pushes the car onto the road. More wing can help in corners but add drag on straights.",
  ],
  bop: [
    "성능 조정(BoP)",
    "Balance of Performance",
    "서로 다른 차의 성능 차이를 줄이기 위해 무게나 출력 등을 조정합니다. 추정값과 주최 측 발표 수치를 구분해 보세요.",
    "Weight and power adjustments help balance different cars. Look for whether a figure is inferred or published.",
  ],
  sim: [
    "실측과 예상",
    "Recorded vs simulated",
    "예선 기록은 당시의 날씨와 드라이버가 만든 결과입니다. 모델이 조건을 바꿔 계산한 시간은 실제 기록과 다를 수 있습니다.",
    "Qualifying reflects a particular driver and weather. Model times under different assumptions can vary.",
  ],
};
const topics = {
  home: ["lap", "gap", "sim"],
  simulation: ["lap", "gap", "pole", "down", "bop", "sim"],
  "grand-prix": ["ghost", "gap", "down", "stint", "undercut", "sim"],
  garage: ["down", "bop"],
  strategy: ["stint", "undercut"],
  setup: ["down", "lap"],
  bop: ["bop", "sim"],
  racing: ["pole", "lap"],
};
export function enhancePage(html, path, lang) {
  const page = path.slice(1) || "home";
  html = runTools(html, page, lang);
  if (!Object.hasOwn(topics, page)) return html;
  const en = lang === "en";
  const guide = `<details data-no-translate class="kb-reading"><summary>${en ? "Reading the numbers" : "처음이라면 · 기록 읽는 법"}</summary><div>${topics[
    page
  ]
    .map((id) => {
      const [ko, name, body, english] = terms[id];
      return (
        '<details class="kb-term"><summary>' +
        (en ? name : ko) +
        "</summary><p>" +
        (en ? english : body) +
        "</p></details>"
      );
    })
    .join("")}</div></details>`;
  const css =
    "<style>.kb-reading{margin:16px 0;color:var(--muted);font-size:15px;line-height:1.65;word-break:keep-all;overflow-wrap:anywhere}.kb-reading summary{cursor:pointer;color:var(--mint);min-height:44px;line-height:44px;width:fit-content}.kb-reading dt{color:var(--text);font-weight:700}.kb-reading dd{margin:0 0 12px;max-width:68ch}#gp button:disabled{opacity:.45;cursor:default}#gp #picks{margin:16px 0}#gp #prediction{color:var(--mint)}@media(max-width:480px){.ls-map-wrap,.ls-line-bar,.ls-driver,.ls-driver select,.home-series .section-head,.home-series .controls,.home-series label,.home-series select{min-width:0!important;max-width:100%!important;box-sizing:border-box}.ls-line-bar,.home-series .section-head{flex-wrap:wrap}.ls-driver select,.home-series select{width:100%;min-height:44px}.ls-zoombox,.kb-replay{max-width:100%}}</style>";
  const anchor =
    page === "grand-prix"
      ? '<section id="race">'
      : page === "home"
        ? "</main>"
        : "</h1>";
  const content =
    html.includes(anchor) && anchor !== "</main>"
      ? html.replace(anchor, anchor + guide)
      : html.replace("</main>", guide + "</main>");
  return content
    .replace("</head>", css + "</head>")
    .replace(
      "</body>",
      "<script>(" +
        usageClient.toString() +
        ")(" +
        JSON.stringify(page) +
        ")</script></body>",
    );
}
