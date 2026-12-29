import { circuits, roster } from "./grand-prix.js";
import { lapsimRace } from "./lapsim/race-data.js";
import { lapsimCalibration } from "./lapsim/calibration-data.js";
import { lapsimLearned } from "./lapsim/learned-data.js";
import { lapsimF1Poles } from "./lapsim/f1-poles-data.js";
import { lapsimAllTracks as tracks } from "./lapsim/tracks.js";
import { trackWarn } from "./simulator-controls.js";

const css = `<style>
.kb-reading .kb-term{border-top:1px solid var(--line)}
.kb-reading .kb-term summary{font-weight:600;color:inherit}
.kb-reading .kb-term p{margin:0 0 12px;max-width:65ch}
.run-kit{font-variant-numeric:tabular-nums;margin:16px 0;line-height:1.55;font-size:14px;min-width:0;overflow-wrap:anywhere;word-break:keep-all}
.run-kit :is(summary,a,button){cursor:pointer;display:inline-flex;align-items:center;min-height:44px;box-sizing:border-box;color:var(--mint);font:inherit}
.run-kit summary{display:list-item;line-height:44px}
.run-kit details{border-block-start:1px solid var(--line)}
.run-kit button,.run-kit a{padding:6px 10px;border:1px solid var(--line);background:none;border-radius:8px;max-width:100%;text-decoration:none}
.run-kit .run-bar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:10px 0}
.run-kit p{margin:6px 0 12px;font-size:14px}
.run-kit small{display:block;font-size:13px;opacity:.88}
.run-kit textarea{display:block;background:var(--surface);color:inherit;border:1px solid var(--line);border-radius:8px;box-sizing:border-box;width:100%;font:inherit;padding:12px;margin:10px 0}
.run-kit mark{background:transparent;color:var(--mint);font-weight:700;margin-inline-end:8px}
.run-kit mark[data-kind=estimate]{color:inherit;border-bottom:1px dashed currentColor}
.run-kit mark[data-kind=assume]{color:#ebad56}
.run-kit [hidden]{display:none!important}
.run-kit :is(button,a,summary):focus-visible{outline:2px solid currentColor;outline-offset:3px}
.run-kit [role=alert]{color:inherit;border-inline-start:3px solid #ebad56;padding-inline-start:10px}
@media(max-width:700px){
main :is(.su-form,.bop-calc,form[data-laps]) :is(select,button,input:not([type=checkbox])),.ls-controls select{min-height:44px;max-width:100%;font-size:16px}
main :is(.ls-race,.ls-stage svg,.su-form,.bop-calc){max-width:100%}
.run-scroll{overflow-x:auto;max-width:100%;overscroll-behavior-x:contain}
.run-scroll table{font-variant-numeric:tabular-nums}
.run-scroll th:first-child{position:sticky;left:0;background:var(--surface)}
.run-kit .run-bar>*{flex:1 1 auto;justify-content:center}
}
</style>`;

export function runTools(html, page, lang) {
  const en = lang === "en";
  if (
    ![
      "simulation",
      "grand-prix",
      "strategy",
      "garage",
      "setup",
      "bop",
      "ai",
    ].includes(page)
  )
    return html;
  const gp = page === "grand-prix",
    lap = page === "simulation";
  const options = { page, en };
  if (lap || gp) {
    options.strategies = Object.keys(lapsimRace.tracks).filter(
      (k) => lapsimRace.tracks[k].laps >= 16,
    );
    options.warn = circuits.filter((k) => trackWarn(k, tracks[k]));
    options.calibration = lapsimCalibration.generatedAt;
    options.endurance = lapsimLearned.generated;
    if (lap) {
      options.cars = roster.map((r) => r[0]);
      options.circuits = circuits;
      options.errors = Object.fromEntries(
        [2025, 2026].map((y) => {
          const { rmsPct, n } = lapsimCalibration.seasons[y].holdout;
          return [y, [rmsPct, n]];
        }),
      );
    }
    if (gp) {
      const id = html.match(
        /id="gp-data">\{[^<]{0,256}?"track":"([a-z0-9-]+)"/,
      )?.[1];
      options.poles = Object.fromEntries(
        Object.entries(lapsimF1Poles[id] || {}).map(([y, r]) => [y, r.lap]),
      );
    }
  }
  if (page === "strategy")
    options.race = [
      lapsimRace.generatedAt.slice(0, 10),
      lapsimRace.test.rmsPct.toFixed(2),
      lapsimRace.test.races,
    ];
  const fn = page === "ai" ? questionClient : runClient;
  const script =
    "<script>(" +
    fn.toString() +
    ")(" +
    JSON.stringify(options).replaceAll("<", "\\u003c") +
    ")</script>";
  return html
    .replace("</head>", css + "</head>")
    .replace("</body>", () => script + "</body>");
}

function questionClient({ en }) {
  if (location.hash !== "#analysis") return;
  const box = document.createElement("section");
  box.className = "run-kit";
  box.id = "analysis";
  box.dataset.noTranslate = "";
  const t = (ko, eng) => (en ? eng : ko);
  const h = document.createElement("h2");
  h.textContent = t("내 기록으로 질문하기", "Ask about your result");
  box.append(h);
  document.querySelector(".ai-page")?.prepend(box);
  let prompt;
  try {
    prompt = sessionStorage.getItem("kb-question-v1");
  } catch {}
  if (!prompt) {
    box.append(
      t(
        "이 탭에서 시뮬레이션 결과를 먼저 선택해 주세요.",
        "Choose a simulation result in this tab first.",
      ),
    );
    return;
  }
  const area = document.createElement("textarea"),
    copy = document.createElement("button"),
    status = document.createElement("small");
  area.value = prompt;
  area.rows = 7;
  area.setAttribute("aria-label", h.textContent);
  copy.textContent = t("질문 복사", "Copy question");
  status.setAttribute("role", "status");
  status.textContent = t(
    "내용을 수정하고 꽁보다를 연결한 AI에 붙여 넣으세요. 자동 전송되지 않습니다.",
    "Edit and paste into your connected AI. Nothing is sent automatically.",
  );
  copy.onclick = async () => {
    try {
      await navigator.clipboard.writeText(area.value);
      status.textContent = t("복사했습니다.", "Copied.");
    } catch {
      area.select();
      status.textContent = t(
        "선택한 내용을 직접 복사해 주세요.",
        "Copy the selected text manually.",
      );
    }
  };
  box.append(area, copy, status);
}

function runClient(config) {
  const { page, en } = config,
    t = (ko, eng) => (en ? eng : ko);
  const q = (s) => document.querySelector(s);
  const el = (tag, text, cls) => {
    const n = document.createElement(tag);
    if (text) n.textContent = text;
    if (cls) n.className = cls;
    return n;
  };
  const link = (text, href) => {
    const a = el("a", text);
    a.href = href;
    return a;
  };
  const button = (text, fn) => {
    const b = el("button", text);
    b.type = "button";
    b.onclick = fn;
    return b;
  };
  const current = new URLSearchParams(location.search);
  const key = "kb-runs-v1";
  const valid = (path) =>
    typeof path === "string" &&
    /^\/(simulation|grand-prix|strategy|garage|setup|bop)\?[^\\\s]*$/.test(
      path,
    );
  const read = () => {
    const data = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(data)
      ? data
          .filter(
            (x) =>
              x &&
              valid(x.path) &&
              typeof x.title === "string" &&
              Number.isFinite(x.ms),
          )
          .slice(0, 30)
      : [];
  };
  const save = (list) => {
    let recent = 0;
    localStorage.setItem(
      key,
      JSON.stringify(list.filter((x) => x.star || ++recent <= 10).slice(0, 30)),
    );
  };
  const fromForm = (form) => new URLSearchParams(new FormData(form));
  const kit = () => {
    const box = el("section", "", "run-kit");
    box.dataset.noTranslate = "";
    return box;
  };
  const historyBox = kit(),
    history = el("details"),
    summary = el(
      "summary",
      t("최근 실행과 즐겨찾기", "Recent runs and favorites"),
    ),
    historyList = el("div");
  history.append(summary, historyList);
  historyBox.append(history);
  const guide = q(".kb-reading");
  if (!guide) return;
  guide.after(historyBox);
  const unavailable = t(
    "브라우저 저장소를 사용할 수 없습니다.",
    "Browser storage unavailable.",
  );
  function renderHistory() {
    historyList.replaceChildren();
    try {
      const list = read().sort((a, b) => Number(b.star) - Number(a.star));
      historyList.append(
        el(
          "small",
          list.length
            ? t(
                "이 브라우저에 저장된 최근 10건과 즐겨찾기입니다.",
                "Last ten runs and favorites in this browser.",
              )
            : t(
                "아직 기록이 없습니다. 조건을 바꾸거나 경기를 완주해 보세요.",
                "No runs yet. Change settings or finish a race.",
              ),
        ),
      );
      for (const x of list) {
        const row = el("div", "", "run-bar");
        const remove = button(t("삭제", "Remove"), () => {
          try {
            save(read().filter((y) => y.path !== x.path));
            renderHistory();
            if (active?.path === x.path) updateStar(false);
          } catch {
            remove.textContent = unavailable;
          }
        });
        row.append(link((x.star ? "★ " : "") + x.title, x.path), remove);
        historyList.append(row);
      }
    } catch {
      historyList.textContent = unavailable;
    }
  }
  history.ontoggle = renderHistory;
  let active, starButton, lastRun;
  function updateStar(on) {
    if (!starButton) return;
    starButton.setAttribute("aria-pressed", String(on));
    starButton.textContent = on
      ? t("★ 즐겨찾기 해제", "★ Remove favorite")
      : t("☆ 즐겨찾기 추가", "☆ Add favorite");
  }
  const box = kit(),
    bar = el("div", "", "run-bar"),
    note = el("small"),
    status = el("small");
  status.setAttribute("role", "status");
  const evidence = [];
  function result(item, summaryText, auto = true) {
    evidence.length = 0;
    box.replaceChildren();
    bar.replaceChildren();
    status.textContent = "";
    note.textContent = "";
    active = item;
    starButton = button("", () => {
      try {
        const list = read(),
          on = !list.find((x) => x.path === item.path)?.star;
        if (on && list.filter((x) => x.star).length >= 20) {
          status.textContent = t(
            "즐겨찾기는 20개까지 저장됩니다.",
            "Up to 20 favorites.",
          );
          return;
        }
        save([
          { ...item, star: on },
          ...list.filter((x) => x.path !== item.path),
        ]);
        updateStar(on);
        renderHistory();
      } catch {
        status.textContent = unavailable;
      }
    });
    updateStar(false);
    try {
      const list = read(),
        star = !!list.find((x) => x.path === item.path)?.star;
      updateStar(star);
      const previous = list.find(
        (x) => x.group === item.group && x.path !== item.path && x.ms > 0,
      );
      if (previous && item.ms) {
        const delta = item.ms - previous.ms;
        const a = link(t("직전 조건", "Previous run"), previous.path);
        note.append(
          t("같은 서킷 · ", "Same circuit · "),
          a,
          " ",
          (previous.ms / 1000).toFixed(3) +
            " → " +
            (item.ms / 1000).toFixed(3) +
            " s · " +
            (delta === 0
              ? t("동일", "Equal")
              : (Math.abs(delta) / 1000).toFixed(3) +
                (delta < 0
                  ? t("초 단축", " s faster")
                  : t("초 증가", " s slower"))),
        );
      }
      if (auto && item.path !== lastRun) {
        save([{ ...item, star }, ...list.filter((x) => x.path !== item.path)]);
        lastRun = item.path;
      }
      if (history.open) renderHistory();
    } catch {
      status.textContent = unavailable;
    }
    bar.append(starButton);
    if (summaryText)
      bar.append(
        button(t("분석 질문 만들기", "Prepare an AI question"), () => {
          const text = [
            item.title,
            summaryText,
            ...evidence,
            t(
              "실측과 모델 가정을 구분해 주세요. 차이는 위 수치로 계산하고 원인은 가설로 설명해 주세요. 전체 검증 오차를 이번 결과의 오차 범위로 쓰지 마세요. 외부 사실은 확인한 출처를 밝히고, 근거가 부족하면 무엇을 알 수 없는지 적어 주세요. 다음에 바꿔 볼 조건 한 가지를 제안해 주세요.",
              "Separate observations from model assumptions. Calculate differences from the supplied values and treat causes as hypotheses. Aggregate validation error is not an interval for this result. Cite verified sources for external facts, state what is unknown and suggest one change to test.",
            ),
            location.origin + item.path,
          ].join("\n");
          try {
            sessionStorage.setItem("kb-question-v1", text);
            location.assign("/ai#analysis");
          } catch {
            const field = el("textarea");
            field.value = text;
            field.rows = 6;
            box.append(field);
            field.select();
            status.textContent = t(
              "질문을 직접 복사해 주세요.",
              "Copy the question manually.",
            );
          }
        }),
      );
    box.append(bar, note, status);
  }

  function basis(kind, body, warn) {
    const p = el("p"),
      badge = el(
        "mark",
        kind === "record"
          ? t("실측", "Recorded")
          : kind === "assume"
            ? t("가정", "Assumption")
            : t("모델", "Model"),
      );
    badge.dataset.kind = kind;
    evidence.push(badge.textContent + " · " + body);
    p.append(badge, body);
    box.prepend(p);
    if (warn) {
      const caution = el(
        "small",
        t(
          "이 서킷은 검증 자료가 부족하거나 오차가 큽니다. 작은 격차는 순위보다 경향으로 읽어 주세요.",
          "Limited validation or higher error here. Small gaps may not establish an order.",
        ),
      );
      caution.setAttribute("role", "alert");
      evidence.push(caution.textContent);
      p.after(caution);
    }
  }
  const strategy = (id, path) => {
    if (!config.strategies.includes(id)) return;
    const a = link(
      t("피트 전략 설계", "Plan pit stops"),
      "/strategy?track=" + encodeURIComponent(id) + "&via=" + page,
    );
    a.onclick = () => {
      try {
        sessionStorage.setItem(
          "kb-return-" + page,
          JSON.stringify({ id, path }),
        );
      } catch {}
    };
    bar.prepend(a);
  };
  const titleOf = (s) => s?.selectedOptions[0]?.textContent?.trim() || "";
  function lap() {
    const r = window.kbResult,
      select = q(".ls-controls [name=track]");
    if (!guide.isConnected) {
      const host = q(".ls-hero") || q("main");
      host?.append(guide, historyBox);
    }
    if (!r?.rows?.length || !select) return;
    const id = select.value,
      ids = [...new Set([r.car, ...r.rivals].filter(Boolean))];
    const params = new URLSearchParams({ track: id, car: r.car });
    ids.slice(1, 3).forEach((v, i) => params.set(i ? "vs2" : "vs", v));
    if (r.weather) params.set("weather", r.weather);
    if (r.partial || r.modified) {
      box.replaceChildren(
        el(
          "p",
          t(
            "예보·드라이버·차 변경을 해제하면 이 조건을 저장하거나 그랑프리로 보낼 수 있습니다.",
            "Reset forecast, driver and car modifications to save or race these settings.",
          ),
        ),
      );
      (q(".grid-actions") || q(".ls-stage"))?.after(box);
      return;
    }
    const path = "/simulation?" + params + (ids.length > 1 ? "#compare" : "");
    const title =
      "LapSim · " +
      titleOf(select) +
      " · " +
      r.rows.map((x) => x.car).join(" / ") +
      (r.weather ? " · " + r.weather : "");
    const ms = Math.round(r.rows[0].lap * 1000);
    result(
      { path, title, ms, group: "lap/" + id + "/" + r.car },
      t("모델 한 랩 ", "Modeled lap ") +
        r.rows.map((x) => x.car + " " + x.lap.toFixed(3) + " s").join(" · ") +
        "\n" +
        (r.reference > 0
          ? t("기준 차 실측 ", "Reference car recorded lap ") +
            r.reference +
            " s" +
            (r.corrected
              ? t(
                  " · 실측에 맞춰 보정한 결과로 독립 예측이 아닙니다.",
                  " · Calibrated to the recorded lap, not an independent prediction.",
                )
              : "")
          : t(
              "이 조건에서 기준 차와 대조할 실측 기록이 없습니다.",
              "No matching recorded lap for the reference car under these conditions.",
            )),
    );
    const error = config.errors[r.car];
    const source = error
      ? "F1 " +
        r.car +
        " · " +
        config.calibration +
        " · " +
        t("별도 검증 RMS 오차 ", "Held-out RMS error ") +
        error[0] +
        "% (n=" +
        error[1] +
        ")"
      : r.car.startsWith("wec-")
        ? "Al Kamel · " + config.endurance
        : t(
            "차별 보정 근거는 상세 수치를 확인하세요.",
            "See car details for calibration.",
          );
    basis("estimate", source, config.warn.includes(id));
    if (!r.reference)
      box.append(
        el(
          "small",
          t(
            "이 조건에서 직접 비교할 실측 기록이 없습니다.",
            "No matching recorded lap for these settings.",
          ),
        ),
      );
    strategy(id, path);
    if (
      config.circuits.includes(id) &&
      ids.every((v) => config.cars.includes(v))
    ) {
      const gp = new URLSearchParams({ track: id });
      for (const v of ids) gp.append("entry", v);
      if (ids.length === 1)
        gp.append("entry", r.car === "2026" ? "2025" : "2026");
      if (r.weather) gp.set("weather", r.weather);
      bar.prepend(
        link(
          t("이 조건으로 그랑프리", "Race these settings") + " ↗",
          "/grand-prix?" + gp + "#race",
        ),
      );
      box.append(
        el(
          "small",
          (ids.length === 1
            ? t("상대 차 자동 추가 · ", "Opponent added · ")
            : "") +
            (r.weather
              ? t("수동 날씨를 유지합니다.", "Manual weather retained.")
              : t(
                  "그랑프리에서는 모든 차에 기온 25°C, 노면 35°C를 적용합니다.",
                  "Grand Prix uses 25°C air and 35°C track for all cars.",
                )),
        ),
      );
    } else
      box.append(
        el(
          "small",
          t(
            "현재 조합은 가상 그랑프리에서 지원하지 않습니다.",
            "This combination is unavailable in Grand Prix.",
          ),
        ),
      );
    (q(".grid-actions") || q(".ls-stage"))?.after(box);
  }
  function race() {
    const report = q("#report");
    if (!report) return;
    const data = JSON.parse(q("#gp-data").textContent);
    const { rows, track, name, replay, query, count } = data;
    let done = false;
    function finish() {
      if (report.hidden || done) return;
      done = true;
      const title =
        "GP · " +
        name +
        " · " +
        count +
        " LAP" +
        (data.weather ? " · " + data.weather : "") +
        " · " +
        rows.map((r) => r.label).join(" / ");
      const info = rows
        .map((r) => r.label + " " + (r.total / 1000).toFixed(3) + " s")
        .join(" · ");
      const path = "/grand-prix?" + query + "#race";
      result(
        {
          title,
          path,
          ms: rows[0].total,
          group:
            "gp/" + track + "/" + count + "/" + (replay ? "archive" : "model"),
        },
        count +
          " LAP · " +
          (replay
            ? t("예선 실측", "Recorded qualifying")
            : t("가상 대결", "Simulated race")) +
          "\n" +
          info,
      );
      report.querySelector(".gp-podium")?.after(box);
      if (replay) {
        basis(
          "record",
          "TracingInsights · 2023 / 2024 " + t("예선", "qualifying"),
        );
        return;
      }
      if (rows.some((r) => !r.id.startsWith("wec"))) strategy(track, path);
      const refs = rows.filter((r) => config.poles[r.id] > 0);
      basis(
        "estimate",
        t("우승 기록 · ", "Winning time · ") +
          rows[0].label +
          " · " +
          (rows[0].total / 1000).toFixed(3) +
          " s",
        config.warn.includes(track),
      );
      if (refs.length) {
        const d = el("details");
        d.append(
          el(
            "summary",
            t("예선 실측과 한 랩 비교", "Compare with qualifying laps"),
          ),
        );
        for (const r of refs) {
          const ref = config.poles[r.id],
            delta = r.lap / 1000 - ref;
          d.append(
            el(
              "p",
              r.label +
                " · " +
                t("실측 ", "Recorded ") +
                ref.toFixed(3) +
                " s → " +
                t("모델 ", "Model ") +
                (r.lap / 1000).toFixed(3) +
                " s (" +
                (delta > 0 ? "+" : "") +
                delta.toFixed(3) +
                " s)",
            ),
          );
        }
        d.append(
          el(
            "small",
            t(
              "TracingInsights 예선 기록 · 날씨와 보정 조건이 달라 이 차이는 독립 검증 오차가 아닙니다.",
              "TracingInsights qualifying. Different conditions and calibration mean this is not independent validation.",
            ),
          ),
        );
        box.append(d);
      } else
        box.append(
          el(
            "small",
            t(
              "이 조합과 비교할 F1 예선 실측값이 없습니다.",
              "No matching F1 qualifying laps.",
            ),
          ),
        );
      if (rows.some((r) => r.id === "custom"))
        basis(
          "assume",
          t("KR-01은 가상 설계입니다.", "KR-01 is a hypothetical build."),
        );
    }
    new MutationObserver(finish).observe(report, {
      attributes: true,
      attributeFilter: ["hidden"],
    });
    finish();
  }
  function plan() {
    const target = q("[data-plan-result]"),
      track = q('form[action="/strategy"] select[name=track]');
    if (!track) return;
    const id = track.value;
    const via = current.get("via");
    const info = kit();
    if (via === "simulation" || via === "grand-prix") {
      info.append(
        el(
          "p",
          t(
            "서킷만 전략 계산에 사용합니다. 이전 차와 날씨는 돌아갈 때 복원됩니다. 전략은 F1 건조 노면 모델 기준입니다.",
            "Only the circuit affects this dry F1 model. Return to restore the previous cars and weather.",
          ),
        ),
      );
      try {
        const back = JSON.parse(sessionStorage.getItem("kb-return-" + via));
        if (
          back?.id === id &&
          valid(back.path) &&
          back.path.startsWith("/" + via + "?")
        ) {
          info.append(
            link(
              t("이전 설정으로 돌아가기", "Return to previous settings"),
              back.path,
            ),
          );
          const input = el("input");
          input.type = "hidden";
          input.name = "via";
          input.value = via;
          q("[data-laps]")?.append(input);
        }
      } catch {}
      historyBox.after(info);
    }
    const recorded = q("[data-plan-ms]");
    if (!target || !recorded) return;
    const params = fromForm(q("[data-laps]"));
    params.delete("via");
    const ms = Number(recorded.dataset.planMs);
    const title =
      "StrategySim · " +
      titleOf(track) +
      " · " +
      (params.get("race") || "F1") +
      " · " +
      params.get("stops") +
      " PIT";
    result(
      {
        title,
        path: "/strategy?" + params,
        ms,
        group: "strategy/" + id + "/" + (params.get("race") || ""),
      },
      recorded.textContent +
        "\n" +
        [...target.querySelectorAll(".stints")]
          .map(
            (s, i) =>
              (i ? t("최적 전략 ", "Optimum ") : t("내 전략 ", "My plan ")) +
              [...s.querySelectorAll("b")]
                .map((x) => x.textContent)
                .join(" → "),
          )
          .join("\n"),
    );
    const [date, error, n] = config.race;
    basis(
      "estimate",
      "TracingInsights · " +
        date +
        " · " +
        t(
          "선두권 레이스 페이스 검증 RMS 오차 ",
          "Leading race pace validation RMS error ",
        ) +
        error +
        "% (n=" +
        n +
        ")",
    );
    const gap = +recorded.dataset.planGap;
    box.append(
      el(
        "p",
        gap === 0
          ? t(
              "이 조합은 최적 전략과 같은 기록입니다.",
              "This plan matches the optimum.",
            )
          : t("최적 전략보다 ", "Behind the optimum by ") +
              gap.toFixed(3) +
              t(
                "초 늦습니다. 정차 시점과 타이어를 하나씩 바꿔 보세요.",
                " s. Change one stop or tyre at a time.",
              ),
      ),
    );
    target.after(box);
  }

  function garage() {
    const form = q("#garage form"),
      data = q("#garage-data");
    if (!form || !data) return;
    const { track, title, names, lapsMs } = JSON.parse(data.textContent);
    const fields = form.querySelector("strong + .pair");
    if (fields) {
      const d = el("details"),
        s = el("summary", t("고급 설계 설정", "Advanced design settings"));
      fields.before(d);
      d.append(s, fields);
      fields.addEventListener("invalid", () => (d.open = true), true);
    }
    result(
      {
        title: "Garage · " + title + " · " + names.slice(1).join(" / "),
        path: "/garage?" + fromForm(form),
        group: "garage/" + track,
        ms: lapsMs[0],
      },
      names
        .map((x, i) => x + " " + (lapsMs[i] / 1000).toFixed(3) + " s")
        .join(" · "),
    );
    basis(
      "assume",
      t(
        "내 차는 2025년 F1 기반 가상 설계입니다. 비교 기준은 1라운드 한 랩입니다.",
        "Hypothetical 2025 F1 design. Comparison uses your first round lap.",
      ),
    );
    q("#garage .analysis")?.before(box);
  }
  function reference() {
    const params = new URLSearchParams();
    for (const name of [
      "track",
      "phase",
      "series",
      "sc",
      "class",
      "car",
      "wet",
      "year",
      "event",
      "mode",
    ])
      if (current.has(name)) params.set(name, current.get(name));
    const title =
      [
        q("main h1")?.textContent,
        ...Array.from(
          document.querySelectorAll(".su-form select,.bop-pick select"),
        )
          .filter((s) => s.getClientRects().length)
          .map(titleOf),
      ]
        .filter(Boolean)
        .join(" · ") || page;
    result(
      { title, path: "/" + page + "?" + params, ms: 0, group: page },
      "",
      !!params.size,
    );
    historyBox.after(box);
  }
  if (page === "simulation") {
    document.addEventListener("kb-results", () => queueMicrotask(lap));
    if (window.kbResult) lap();
  } else if (page === "grand-prix") race();
  else if (page === "strategy") plan();
  else if (page === "garage") garage();
  else reference();
  for (const table of document.querySelectorAll("main table")) {
    if (
      table.closest(".scroll,.run-scroll,#race,#garage,.ls-stage") ||
      getComputedStyle(table.parentElement).overflowX === "auto"
    )
      continue;
    const wrap = el("div", "", "run-scroll");
    table.before(wrap);
    wrap.append(table);
  }
  document.addEventListener("submit", (event) =>
    queueMicrotask(() => {
      const b = event.submitter;
      if (
        event.defaultPrevented ||
        b?.tagName !== "BUTTON" ||
        b.childElementCount
      )
        return;
      const old = b.textContent;
      b.setAttribute("aria-busy", "true");
      b.textContent = t("불러오는 중…", "Loading…");
      window.addEventListener(
        "pageshow",
        () => {
          b.textContent = old;
          b.removeAttribute("aria-busy");
        },
        { once: true },
      );
    }),
  );
}
