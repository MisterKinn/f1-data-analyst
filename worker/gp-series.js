// Fictional upgrades on an isolated copy of the TUM reference, never a fitted car.
const defaults = [1, 1, 2];
export const upgrades = ["power", "light", "aero"];
export function designOf(params) {
  const levels = upgrades.map((k, i) => params.get(k) ?? String(defaults[i]));
  if (
    levels.some((v) => !/^([0-4])$/.test(v)) ||
    levels.reduce((n, v) => n + Number(v), 0) > 6
  )
    return null;
  return levels.map(Number);
}
export function prototypeCar(base, [power, light, aero]) {
  const wing = aero - 2;
  return {
    ...base,
    mass: base.mass - light * 3,
    pIce: base.pIce * (1 + power * 0.02),
    clA: base.clA * (1 + wing * 0.04),
    clALow: base.clALow * (1 + wing * 0.04),
    cdA: base.cdA * (1 + wing * 0.03),
    cdALow: base.cdALow * (1 + wing * 0.03),
  };
}
export function workshop(design, t) {
  const levels = design || defaults;
  const names = [
    t("엔진 출력", "Engine power"),
    t("경량화", "Weight saving"),
    t("윙", "Wing"),
  ];
  return `<details class="gp-lab" ${design ? "open" : ""}><summary>${t("나만의 레이싱카", "Build your car")} · KR-01</summary>
 <small>${t("F1 2019 기준 차를 개조합니다. 윙을 높이면 다운포스와 공기 저항이 함께 늘어납니다.", "Modify the 2019 reference car. More wing adds both downforce and drag.")}</small>
 <label><input type="checkbox" name="entry" value="custom" ${design ? "checked" : ""}> ${t("KR-01 출전", "Enter KR-01")}</label>
 ${upgrades.map((key, i) => `<label>${names[i]} <b></b><input type="range" min="0" max="4" step="1" name="${key}" value="${levels[i]}"></label>`).join("")}
 <small id="budget" aria-live="polite"></small>
 <svg viewBox="0 0 240 145" aria-hidden="true" width="100%" fill="currentColor" text-anchor="middle" font-size="12">
 <path d="M120 22L170 72L120 122L70 72Z M120 22V122 M70 72H170" fill="none" stroke="currentColor" opacity=".3"/>
 <polygon fill="#ffdc4033" stroke="#ffdc40" stroke-width="2"/>
 <text x="120" y="14">${names[0]}</text><text x="204" y="76">${names[1]}</text>
 <text x="120" y="139">${t("다운포스", "Downforce")}</text><text x="34" y="76">${t("저항 감소", "Low drag")}</text></svg>
 <div class="gp-actions"><button type="button" id="store-car">${t("설계 저장", "Save build")}</button><button type="button" id="load-car">${t("불러오기", "Load")}</button><button type="button" id="share-car">${t("설계 링크 복사", "Copy build link")}</button></div>
 <small aria-live="polite" id="car-message"></small><input readonly hidden id="car-url"></details>`;
}
export const points = [25, 18, 15, 12, 10, 8];
export function standings(rounds) {
  return rounds[0].rows
    .map(({ id, label, color }) => {
      const scores = rounds.map(({ rows }) => {
        const time = rows.find((r) => r.id === id).total;
        return points[rows.findIndex((r) => r.total === time)];
      });
      return {
        id,
        label,
        color,
        scores,
        total: scores.reduce((a, b) => a + b, 0),
      };
    })
    .sort((a, b) => b.total - a.total);
}
export const roundIds = (start) =>
  [...new Set([start, "monza", "monte-carlo", "spa-francorchamps"])].slice(
    0,
    3,
  );
export function seriesPanel(race, start, run, query, label, t) {
  const ids = roundIds(start);
  const rounds = ids.map((track) =>
    track === race.track ? race : run(query(race, track)),
  );
  const table = standings(rounds);
  const link = (id) =>
    "/grand-prix?" +
    query(race, id).toString().replaceAll("&", "&amp;") +
    "&amp;season=" +
    start +
    "#race";
  return `<section id="cup"><h2>${t("가상 챔피언십", "Virtual championship")}</h2>
 <strong>${t("시즌 우승", "Champion")} · ${table
   .filter((r) => r.total === table[0].total)
   .map((r) => r.label)
   .join(" & ")} · ${table[0].total} pts</strong>
 <div class="gp-actions">${ids.map((id, i) => `<a aria-current="${race.track === id}" href="${link(id)}">R${i + 1} ${label(id)} ↗</a>`).join("")}</div>
 <table><thead><tr><th>${t("차", "Car")}</th><th>R1</th><th>R2</th><th>R3</th><th>PTS</th></tr></thead><tbody>
 ${table.map((r) => `<tr><th style="color:${r.color}">${r.label}</th>${r.scores.map((v) => `<td>${v}</td>`).join("")}<td><b>${r.total}</b></td></tr>`).join("")}</tbody></table>
 <small>${t("라운드를 눌러 각 경기를 재생하세요. 순위별 점수는 25·18·15·12·10·8점이며 동점은 공동 순위입니다.", "Select a round to replay it. Positions earn 25, 18, 15, 12, 10 or 8 points. Ties share rank.")}</small></section>`;
}
