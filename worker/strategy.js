import { raceLaps } from "./lapsim/race-pace.js";

export function stintEditor(q, lang, tr, pole, best, fmt, compound) {
  const t = (ko, en) => (lang === "en" ? en : ko);
  const n = tr.laps,
    two = q.stops === "2",
    min = two ? 6 : 8;
  const a = Number(q.p1 ?? Math.floor(n / (two ? 3 : 2))),
    b = Number(q.p2 ?? Math.floor((n * 2) / 3));
  const tyres = ["SOFT", "MEDIUM", "HARD"];
  const picks = ["MEDIUM", "HARD", "SOFT"].map((d, i) =>
    tyres.includes(q["c" + i]) ? q["c" + i] : d,
  );
  const stints = (two ? [a, b - a, n - b] : [a, n - a]).map((laps, i) => ({
    compound: picks[i],
    laps,
  }));
  const ok =
    stints.every((s) => Number.isInteger(s.laps) && s.laps >= min) &&
    new Set(stints.map((s) => s.compound)).size >= 2;
  const total = ok
    ? raceLaps(tr, pole, stints).reduce((sum, l) => sum + l.time, 0)
    : null;
  const delta = total - best.total;
  const challenge = q.challenge === "1";
  const attempted = challenge && q.p1 != null;
  const strip = (ss) =>
    '<div class="stints">' +
    ss
      .map(
        ([c, l]) =>
          '<b style="flex:' +
          l +
          ";border-color:" +
          { SOFT: "#ff516e", MEDIUM: "#e6ac21", HARD: "#8996ab" }[c] +
          '">' +
          c[0] +
          " " +
          l +
          "</b>",
      )
      .join("") +
    "</div>";
  const input = (i, p) =>
    "<label>" +
    t("피트 인", "Pit after lap") +
    " " +
    i +
    '<input type="number" required min="1" max="' +
    (n - 1) +
    '" name="p' +
    i +
    '" value="' +
    (Number.isFinite(p) ? p : "") +
    '"></label>';
  const tyre = (i) =>
    "<label>Stint " +
    (i + 1) +
    '<select name="c' +
    i +
    '">' +
    tyres
      .map(
        (c) =>
          '<option value="' +
          c +
          '" ' +
          (picks[i] === c ? "selected" : "") +
          ">" +
          compound[c[0]] +
          "</option>",
      )
      .join("") +
    "</select></label>";
  return (
    '<section class="panel grid-strategy" data-no-translate><h2>' +
    n +
    " LAPS · " +
    (challenge
      ? t("피트 전략 도전", "Pit challenge")
      : t("피트 전략", "Pit strategy")) +
    '</h2><form method="get" data-laps="' +
    n +
    '"><input type="hidden" name="track" value="' +
    q.track +
    '">' +
    (q.race ? '<input type="hidden" name="race" value="' + q.race + '">' : "") +
    (challenge
      ? '<input type="hidden" name="challenge" value="1"><p>' +
        t(
          "목표는 모델 최적 기록과 1초 이내입니다. 피트 랩과 타이어를 고르세요.",
          "Finish within one second of the model optimum. Choose your pit laps and tyres.",
        ) +
        "</p>"
      : "") +
    "<label>" +
    t("정차 횟수", "Stops") +
    '<select name="stops"><option>1</option><option ' +
    (two ? "selected" : "") +
    ">2</option></select></label>" +
    tyre(0) +
    input(1, a) +
    tyre(1) +
    "<fieldset " +
    (two ? "" : "disabled hidden") +
    ">" +
    input(2, b) +
    tyre(2) +
    '</fieldset><button class="button primary">' +
    (challenge ? t("기록 도전", "Submit attempt") : t("전략 비교", "Compare")) +
    '</button></form><p class="fine">' +
    t(
      "드라이 타이어 두 종류 이상 · 스틴트당 최소 ",
      "At least two dry compounds · minimum ",
    ) +
    "<span data-min-laps>" +
    min +
    "</span>" +
    t(
      "랩 · 순서에 따른 효과는 제외합니다.",
      " laps per stint · order effects excluded.",
    ) +
    '</p><p role="status" data-plan-status hidden></p>' +
    (!challenge
      ? '<a href="/strategy?track=' +
        q.track +
        (q.race ? "&race=" + q.race : "") +
        '&challenge=1">' +
        t("피트 전략 도전 ↗", "Try the pit challenge ↗") +
        "</a>"
      : "") +
    (challenge && !attempted
      ? "</section>"
      : "<div data-plan-result>" +
        (attempted && ok
          ? "<h3>" +
            (delta <= 1.0000001
              ? t("목표 달성", "Goal reached")
              : t("다시 도전해 보세요", "Try again")) +
            "</h3><p>" +
            t("최적 기록과의 차이 ", "Gap to optimum ") +
            delta.toFixed(3) +
            " s</p>"
          : "") +
        (ok
          ? '<strong data-plan-ms="' +
            Math.round(total * 1000) +
            '" data-plan-gap="' +
            delta.toFixed(3) +
            '">' +
            t("내 전략", "Your plan") +
            " · " +
            fmt(total) +
            "  /  " +
            (delta > 0 ? "+" : "") +
            delta.toFixed(2) +
            " s</strong>" +
            strip(stints.map((s) => [s.compound, s.laps]))
          : '<p role="alert">' +
            t(
              "피트 랩 순서와 최소 랩 수, 타이어 종류를 확인하세요.",
              "Check pit order, minimum stint length and compounds.",
            ) +
            "</p>") +
        (challenge && !ok
          ? ""
          : t("모델 최적 전략", "Model optimum") +
            " · " +
            fmt(best.total) +
            strip(best.stints)) +
        (ok
          ? '<button type="button" class="pill" data-plan-share hidden>' +
            t("전략 링크 복사", "Copy strategy link") +
            "</button>"
          : "") +
        "</div></section>")
  );
}
