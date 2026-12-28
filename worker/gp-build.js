export function buildTools(lab, t) {
  const inputs = [...lab.querySelectorAll("[type=range]")];
  const message = lab.querySelector("#car-message");
  const manual = lab.querySelector("#car-url");
  const key = "kongboda:kr01:v1";
  const levels = () => inputs.map((el) => Number(el.value));
  lab.querySelector("#store-car").onclick = () => {
    manual.hidden = true;
    try {
      localStorage.setItem(key, levels().join(""));
      message.textContent = t(
        "이 브라우저에 저장했습니다.",
        "Saved in this browser.",
      );
    } catch {
      message.textContent = t(
        "브라우저 저장소를 사용할 수 없습니다.",
        "Browser storage unavailable.",
      );
    }
  };
  lab.querySelector("#load-car").onclick = () => {
    manual.hidden = true;
    try {
      const data = localStorage.getItem(key);
      if (
        !/^[0-4]{3}$/.test(data) ||
        [...data].reduce((sum, d) => sum + Number(d), 0) > 6
      )
        throw Error();
      inputs.forEach((el, i) => (el.value = data[i]));
      inputs[0].dispatchEvent(new Event("input", { bubbles: true }));
      message.textContent = t("저장한 설계를 불러왔습니다.", "Build loaded.");
    } catch {
      message.textContent = t(
        "불러올 설계가 없습니다.",
        "No saved build available.",
      );
    }
  };
  lab.querySelector("#share-car").onclick = async () => {
    const params = new URLSearchParams(new FormData(lab.closest("form")));
    params.delete("entry");
    params.delete("before");
    params.append("entry", "base2019");
    params.append("entry", "custom");
    const url = location.origin + "/grand-prix?" + params + "#store-car";
    try {
      await navigator.clipboard.writeText(url);
      manual.hidden = true;
      message.textContent = t(
        "기준 차와 비교하는 링크를 복사했습니다.",
        "Link copied with the reference car.",
      );
    } catch {
      manual.value = url;
      manual.hidden = false;
      manual.select();
      message.textContent = t(
        "주소를 직접 복사해 주세요.",
        "Copy this address.",
      );
    }
  };
}

// Re-run isolated designs under identical conditions, only on a KR-01 result page.
export function designReport(race, params, simulate, t) {
  const current = race.rows.find((r) => r.id === "custom");
  const [power, light, wing] = race.design;
  const before = params.get("before");
  const old =
    /^[0-4]{3}$/.test(before) &&
    [...before].reduce((s, v) => s + Number(v), 0) <= 6 &&
    before !== race.design.join("")
      ? before
      : "002";
  const laps = new Map([[race.design.join(""), current.lap]]);
  const stock = race.rows.find((r) => r.id === "base2019");
  if (stock) laps.set("002", stock.lap);
  const lap = (key) => {
    if (!laps.has(key)) {
      laps.set(
        key,
        Math.round(simulate("custom", [...key].map(Number)).lapTime * 1000),
      );
    }
    return laps.get(key);
  };
  const clock = (ms) => (ms / 1000).toFixed(3);
  const diff = (ms) =>
    ms === 0
      ? t("동일", "Equal")
      : clock(Math.abs(ms)) +
        (ms < 0 ? t("초 단축", " s faster") : t("초 증가", " s slower"));
  const prior = lap(old);
  const alt = wing > 0 ? wing - 1 : 1;
  const text =
    power + light + alt <= 6
      ? t("윙 ", "Wing ") +
        wing +
        " → " +
        alt +
        " · " +
        diff(lap("" + power + light + alt) - current.lap)
      : t(
          "윙을 높이려면 예산 1점이 필요합니다.",
          "Free one point to increase wing.",
        );
  return `<p id="build-result"><strong>KR-01 · ${old === "002" ? t("기준 차", "Reference") : t("이전 설계", "Previous build") + " " + old.split("").join("/")}</strong><br>${clock(prior)} → ${clock(current.lap)} s · ${diff(current.lap - prior)}<br>${text}</p>`;
}
