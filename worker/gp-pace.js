import { lapsimRace } from "./lapsim/race-data.js";
import { raceLaps } from "./lapsim/race-pace.js";

// Keep the calibrated dry model intact. Rain is an explicit what-if overlay.
export function comparePlans(model, tr, pole, rain, delay, pit) {
  const n = tr.laps;
  const toMs = (s) => Math.round(s * 1000);
  return [1, 2].map((stops) => {
    const last = rain
      ? rain - 1 + (stops === 1 ? delay : 0)
      : stops === 1
        ? pit
        : Math.round((n * 2) / 3);
    const first = stops === 1 ? last : Math.round(last / 2);
    const stints = [{ compound: "MEDIUM", laps: first }];
    if (stops === 2) stints.push({ compound: "SOFT", laps: last - first });
    stints.push({ compound: rain ? "MEDIUM" : "HARD", laps: n - last });
    let total = 0;
    const laps = model(tr, pole, stints).map(({ lap, time, age, compound }) => {
      const wet = rain && lap >= rain;
      const inter = wet && lap > last;
      const penalty = wet ? pole * (inter ? 0.1 : 0.25) : 0;
      const ms = toMs(time + penalty);
      total += ms;
      return {
        lap,
        ms,
        total,
        age,
        compound: inter ? "I" : compound[0],
        pit: lap > 1 && !age,
      };
    });
    return { laps, total, stints };
  });
}

export function pacePanel(race, t) {
  const tr = lapsimRace.tracks[race.track];
  const cars = race.rows.filter((r) => !r.id.startsWith("wec"));
  if (race.replay || !tr || !cars.length) return { markup: "", code: "" };
  const n = tr.laps;
  const mid = Math.round(n / 2);
  const car = cars.find((r) => r.id === "custom") ?? cars[0];
  const markup = `<details id="pace"><summary>${t("피트 전략 비교", "Pit strategy")} · ${n} LAPS</summary>
 <small>${t("같은 차로 서킷 전체 경기 거리를 달립니다. 위 고스트 대결과 별도 계산입니다.", "Run the full race distance in the same car, separately from the ghost race.")}</small>
 <div class="gp-actions"><select aria-label="${t("전략 비교 차량", "Strategy car")}">${cars.map((r) => `<option value="${r.lap}" ${r === car ? "selected" : ""}>${r.label}</option>`).join("")}</select>
 <select aria-label="${t("강우 시작", "Rain onset")}"><option value="0">${t("건조", "Dry")}</option>${[0.4, 0.7].map((x) => `<option value="${Math.round(n * x)}">L${Math.round(n * x)} · ${t("비 시작", "Rain begins")}</option>`).join("")}</select></div>
 <label>${t("1스톱 · 피트 진입 랩", "One stop · pit after lap")} <b></b><input type="range" min="5" max="${n - 5}" value="${mid}"></label>
 <label hidden><input type="checkbox"> ${t("1스톱만 빗길 타이어로 2랩 늦게 교체", "Delay the one-stop rain switch by two laps")}</label>
 <p aria-live="polite"></p><div class="plans"></div>
 <small>${t("S 소프트 · M 미디엄 · H 하드 · I 인터미디어트", "S soft · M medium · H hard · I intermediate")}</small>
 <small>${t("↻ 교체 직후 랩에 피트 시간 포함 · 누적 격차(초)가 음수면 1스톱 우세", "↻ Pit loss included on the out lap · negative cumulative gap (s) favors one stop")}</small>
 <details><summary>${t("랩별 기록과 누적 격차", "Lap times and cumulative gap")}</summary><table><thead><tr><th>Lap</th><th>1 PIT</th><th>2 PIT</th><th>Δ 1−2</th></tr></thead><tbody></tbody></table></details>
 <small>${t("OpenF1 건조 랩 기반 F1 모델 · 연료 소모와 노면 변화 합산", "F1 model from dry OpenF1 laps · fuel burn and track evolution combined")} ${tr.slope.toFixed(3)} s/lap · PIT +${(tr.pitLoss ?? 22).toFixed(2)} s. ${t("타이어별 마모는 교체 시 초기화합니다. 비는 완주까지 지속한다고 가정하며 기준 랩의 25%를 슬릭에, 10%를 인터에 더합니다. 인터의 기본 페이스·마모는 미디엄을 사용합니다.", "Wear resets at each stop. Rain lasts to the finish and adds 25% of the reference lap on slicks or 10% on intermediates, using medium pace and wear for intermediates.")}</small></details>
`;
  return {
    markup,
    code: `(${paceClient.toString()})(${JSON.stringify(tr)},${raceLaps.toString()},${comparePlans.toString()},${t("false", "true")});`,
  };
}

function paceClient(tr, model, compare, en) {
  const root = document.getElementById("pace");
  const [car, weather] = root.querySelectorAll("select");
  const [pit, delay] = root.querySelectorAll("input");
  const body = root.querySelector("tbody");
  const t = (ko, eng) => (en ? eng : ko);
  const seconds = (ms) => (ms / 1000).toFixed(3);
  const clock = (ms) =>
    Math.floor(ms / 60000) + ":" + seconds(ms % 60000).padStart(6, "0");
  let plans;
  function table() {
    if (!body.closest("details").open) return;
    const cell = (l) =>
      "<td>" + (l.pit ? "↻" : "") + l.compound + " " + seconds(l.ms) + "</td>";
    body.innerHTML = plans[0].laps
      .map((a, i) => {
        const b = plans[1].laps[i];
        return (
          "<tr><th>" +
          a.lap +
          "</th>" +
          cell(a) +
          cell(b) +
          "<td>" +
          seconds(a.total - b.total) +
          "</td></tr>"
        );
      })
      .join("");
  }
  function update() {
    if (!root.open) return;
    const rain = +weather.value;
    pit.parentElement.hidden = !!rain;
    delay.parentElement.hidden = !rain;
    root.querySelector("b").textContent = pit.value;
    plans = compare(
      model,
      tr,
      +car.value / 1000,
      rain,
      delay.checked ? 2 : 0,
      +pit.value,
    );
    const diff = plans[0].total - plans[1].total;
    root.querySelector("p").textContent = diff
      ? (diff > 0 ? 2 : 1) +
        t("스톱이 ", diff > 0 ? " stops · " : " stop · ") +
        seconds(Math.abs(diff)) +
        t("초 빠릅니다.", " s faster.")
      : t("동률", "Tie");
    root.querySelector(".plans").innerHTML = plans
      .map(({ laps, total }, i) => {
        const stops = laps
          .filter((l) => l.pit)
          .map((l) => "L" + (l.lap - 1))
          .join(" / ");
        const bars = laps
          .filter((l) => !l.age)
          .map((l, j, arr) => {
            const len = (arr[j + 1]?.lap ?? tr.laps + 1) - l.lap;
            return (
              '<span style="flex:' +
              len +
              ";background:" +
              { S: "#ff9169", M: "#ffdc40", H: "#eef4ff", I: "#55e3c4" }[
                l.compound
              ] +
              '">' +
              l.compound +
              " " +
              len +
              "</span>"
            );
          })
          .join("");
        return (
          "<strong>" +
          (i + 1) +
          " PIT · " +
          stops +
          " · " +
          clock(total) +
          "</strong><div>" +
          bars +
          "</div>"
        );
      })
      .join("");
    table();
  }
  root.ontoggle = root.oninput = update;
  body.closest("details").ontoggle = table;
}
