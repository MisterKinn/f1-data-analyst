// Interpolate the displayed times over distance. Preserve sector endpoints
// when available, without interpreting intermediate points as measurements.
export function sectorTrace(v, row, road) {
  const n = v.length;
  const a = [0];
  for (let i = 0; i < n; i++)
    a.push(a[i] + 2 / Math.max(2, v[i] + v[(i + 1) % n]));
  const cuts = (road?.sectors || []).map((s) => Math.round(s / road.ds));
  const split =
    row.sectors?.length === 3 &&
    cuts.length === 2 &&
    cuts[0] > 0 &&
    cuts[0] < cuts[1] &&
    cuts[1] < n;
  const stops = split ? [...cuts, n] : [n];
  let start = 0,
    time = 0;
  const result = [0];
  stops.forEach((end, k) => {
    const target = end === n ? row.lap : time + row.sectors[k];
    for (let i = start + 1; i <= end; i++)
      result.push(
        time + (target - time) * ((a[i] - a[start]) / (a[end] - a[start])),
      );
    result[end] = target;
    time = target;
    start = end;
  });
  return result;
}

export function lapReview(notes, result, t, el, btn, colors, traces) {
  const { review, road, rows, speeds, length } = result;
  if (!review || !road) return;
  const signed = (x) =>
    (x > 0.00049 ? "+" : "") + (Math.abs(x) < 0.0005 ? 0 : x).toFixed(3) + " s";
  const detail = (title) => {
    const d = el("details", "lap-review");
    d.append(el("summary", "", title));
    notes.append(d);
    return d;
  };
  const hint = (d, s) => d.append(el("p", "fine", s));
  const order = rows.map((_, i) => i).sort((a, b) => rows[a].lap - rows[b].lap);
  const [first, next] = order;
  const map = road.map,
    n = speeds[0]?.length;
  if (next != null && n && traces?.length === rows.length) {
    const groups = [0, 0, 0];
    const at = (i) => traces[next][i] - traces[first][i];
    for (let i = 0; i < n; i++) {
      const curvature = Math.abs(road.kappa[(i + review.offset) % n]) / 1e5;
      groups[curvature < 1 / 800 ? 0 : curvature < 1 / 120 ? 1 : 2] +=
        at(i + 1) - at(i);
    }
    const labels = [
      t("직선·완만한 구간", "Straights and gentle bends"),
      t("중간 반경 코너", "Medium bends"),
      t("급커브", "Tight bends"),
    ];
    const gain = groups.indexOf(Math.max(...groups)),
      loss = groups.indexOf(Math.min(...groups));
    const winner = rows[first].car,
      runner = rows[next].car;
    const delta = at(n);
    const recap = el("div", "lap-recap");
    recap.append(
      el("b", "", t("어디서 승부가 갈렸을까요?", "Where was the gap made?")),
    );
    const headline =
      delta < 0.0005
        ? t(
            "두 차가 0.001초 단위에서 동률입니다.",
            "The two cars tied to the nearest millisecond.",
          )
        : t(
            winner +
              " · " +
              runner +
              " 대비 " +
              delta.toFixed(3) +
              "초 앞섰습니다.",
            winner + " beat " + runner + " by " + delta.toFixed(3) + " s.",
          );
    recap.append(
      el(
        "p",
        "",
        headline +
          " " +
          t(
            labels[gain] +
              "에서 " +
              groups[gain].toFixed(3) +
              "초를 벌었습니다.",
            groups[gain].toFixed(3) +
              " s gained in " +
              labels[gain].toLowerCase() +
              ".",
          ) +
          (groups[loss] < -0.0005
            ? t(
                " " +
                  labels[loss] +
                  "에서는 " +
                  (-groups[loss]).toFixed(3) +
                  "초를 잃었습니다.",
                " " +
                  (-groups[loss]).toFixed(3) +
                  " s lost in " +
                  labels[loss].toLowerCase() +
                  ".",
              )
            : ""),
      ),
    );
    const breakdown = el("div", "lap-values");
    groups.forEach((gain, i) => {
      const item = el("span", "", labels[i] + "  " + signed(-gain));
      item.style.borderInlineStart =
        "4px solid " + colors[gain >= 0 ? first : next];
      breakdown.append(item);
    });
    recap.append(breakdown);
    hint(
      recap,
      t(
        "음수는 1위 차가 번 시간입니다. 속도와 구간 기록으로 추정했으며 반경 800m와 120m를 기준으로 나눴습니다.",
        "Negative values are time gained by the winner. Estimated from model speed and times using 800 m and 120 m radius thresholds.",
      ),
    );
    notes.append(recap);
    const d = detail(t("속도 그래프와 누적 격차", "Speed and cumulative gap"));
    const wrap = el("div", "lap-charts"),
      chart = el("canvas"),
      track = el("canvas"),
      read = el("div", "lap-values"),
      slider = el("input");
    chart.width = 960;
    chart.height = 340;
    track.width = 480;
    track.height = 340;
    chart.style.touchAction = "pan-y";
    chart.setAttribute(
      "aria-label",
      t("거리별 모델 속도", "Modeled speed by distance"),
    );
    track.setAttribute(
      "aria-label",
      t("서킷 위 현재 위치", "Circuit position"),
    );
    slider.type = "range";
    slider.min = 0;
    slider.max = n;
    slider.value = 0;
    slider.setAttribute("aria-label", t("주행 위치", "Lap position"));
    if (map?.x?.length === n) wrap.append(track);
    wrap.append(chart);
    d.append(wrap, slider, read);
    hint(
      d,
      t(
        "그래프를 움직이거나 드래그하세요. 같은 거리에서 가장 앞선 차를 기준으로 계산한 모델 추정치입니다.",
        "Hover or drag. Estimated gaps are relative to the quickest car at that distance.",
      ),
    );
    const ymax = Math.max(...speeds.map((v) => Math.max(...v))) * 1.08;
    const c = chart.getContext("2d"),
      m = track.getContext("2d");
    const X = (i) => 78 + (i / n) * 870,
      Y = (v) => 320 - (v / ymax) * 294;
    const draw = (ctx, points, color, width) => {
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.lineJoin = "round";
      ctx.stroke();
    };
    const dot = (ctx, x, y, color, r) => {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.strokeStyle = "#0b1417";
      ctx.lineWidth = 3;
      ctx.stroke();
    };
    let points = [];
    if (track.parentNode) {
      const lo = Math.min(...map.x),
        bottom = Math.min(...map.y),
        w = Math.max(...map.x) - lo,
        h = Math.max(...map.y) - bottom;
      const scale = Math.min(430 / w, 290 / h);
      points = map.x.map((x, i) => [
        240 + (x - lo - w / 2) * scale,
        170 - (map.y[i] - bottom - h / 2) * scale,
      ]);
    }
    const lines = speeds.map((v) =>
      Array.from({ length: n + 1 }, (_, i) => [X(i), Y(v[i % n])]),
    );
    function paint() {
      const i = +slider.value,
        j = i % n;
      c.clearRect(0, 0, 960, 340);
      c.font = "24px monospace";
      c.fillStyle = "#bbc9ca";
      for (let y = 0; y <= ymax * 3.6; y += 100) {
        c.fillText(String(y), 10, Y(y / 3.6) + 7);
        draw(
          c,
          [
            [78, Y(y / 3.6)],
            [948, Y(y / 3.6)],
          ],
          "#28363b",
          2,
        );
      }
      lines.forEach((line, k) => draw(c, line, colors[k], 4));
      draw(
        c,
        [
          [X(i), 8],
          [X(i), 330],
        ],
        "#fff",
        2,
      );
      if (points.length) {
        m.clearRect(0, 0, 480, 340);
        draw(m, [...points, points[0]], "#a0b1b5", 8);
        dot(m, ...points[(j + review.offset) % n], "#00e5cc", 13);
      }
      const lead = Math.min(...traces.map((a) => a[i]));
      const distance = Math.round((i / n) * length) + " m";
      read.replaceChildren(el("b", "", distance));
      rows.forEach((row, k) => {
        dot(c, X(i), Y(speeds[k][j]), colors[k], 8);
        const item = el(
          "span",
          "",
          row.car +
            "   " +
            Math.round(speeds[k][j] * 3.6) +
            " km/h   " +
            signed(traces[k][i] - lead),
        );
        item.style.borderInlineStart = "4px solid " + colors[k];
        read.append(item);
      });
      slider.setAttribute("aria-valuetext", read.innerText);
    }
    const move = (e) => {
      const b = chart.getBoundingClientRect();
      slider.value = Math.round(
        ((((e.clientX - b.left) * 960) / b.width - 78) / 870) * n,
      );
      paint();
    };
    chart.onpointerdown = (e) => {
      if (chart.hasPointerCapture(e.pointerId) || e.isTrusted)
        chart.setPointerCapture(e.pointerId);
      move(e);
    };
    chart.onpointermove = move;
    slider.oninput = paint;
    d.ontoggle = () => {
      if (d.open) paint();
    };
  }
  const actual = review.measured,
    model = review.sectors;
  if (
    actual?.length === 3 &&
    model?.length === 3 &&
    actual.every((x) => Number.isFinite(x) && x > 0) &&
    !result.modified
  ) {
    const d = detail(
      t("실제 예선과 모델 비교", "Qualifying vs model") + " · " + rows[0].car,
    );
    const gap = model.map((x, i) => x - actual[i]);
    const biggest = gap.map(Math.abs).indexOf(Math.max(...gap.map(Math.abs)));
    const total = actual.reduce((a, b) => a + b, 0);
    d.append(
      el(
        "p",
        "",
        "S" +
          (biggest + 1) +
          t("에서 차이가 가장 큽니다. ", " has the largest difference. ") +
          signed(gap[biggest]),
      ),
    );
    const table = el("table", "lap-sectors");
    [
      ["", t("예선 실측", "Recorded"), t("모델", "Model"), t("차이", "Delta")],
      ...[0, 1, 2, 3].map((i) => {
        const a = i === 3 ? total : actual[i],
          b = i === 3 ? review.raw : model[i];
        return [
          i === 3 ? "LAP" : "S" + (i + 1),
          a.toFixed(3),
          b.toFixed(3),
          signed(b - a),
        ];
      }),
    ].forEach((r, i) => {
      const tr = table.insertRow();
      for (const [j, v] of r.entries())
        tr.append(el(!i || !j ? "th" : "td", "", v));
    });
    d.append(table);
    hint(
      d,
      t(
        "단위는 초입니다. 같은 연도의 F1 예선 폴 기록과 구간 보정 전 모델을 비교합니다. 음수면 모델이 더 빠릅니다. 보정에 쓰인 자료로 독립 검증이 아닙니다.",
        "Seconds. Same-year F1 qualifying pole vs model before sector correction. Negative means faster in the model. These calibration data are not an independent test.",
      ),
    );
  } else
    hint(
      notes,
      t(
        "같은 조건의 예선 구간 기록이 없어 구간별 실측 비교는 생략했습니다.",
        "No matching qualifying sectors for this setup.",
      ),
    );
  const lab = detail(
    t("조건 하나만 바꿔 보기", "Change one variable") + " · " + rows[0].car,
  );
  hint(
    lab,
    t(
      "기온 +10°C, 차 무게 −10kg, 풍속 +5m/s를 각각 따로 계산합니다. 진행 방향 자료가 없는 서킷에서는 바람을 제외합니다.",
      "Separate runs for +10°C air, −10 kg and +5 m/s wind. Wind requires track headings.",
    ),
  );
  const out = el("div", "lap-probes");
  out.setAttribute("role", "status");
  const run = btn(t("변화량 계산", "Calculate changes"), async () => {
    run.disabled = true;
    out.textContent = t("계산 중…", "Calculating…");
    try {
      const { baseLap, probes, direction } = await result.probe();
      if (!out.isConnected) return;
      if (
        !Number.isFinite(baseLap) ||
        !probes.every((p) => p.slice(1).every(Number.isFinite))
      )
        throw Error();
      const max = Math.max(
        0.001,
        ...probes.map((p) => Math.abs(p[3] - baseLap)),
      );
      out.replaceChildren(
        el(
          "b",
          "",
          t("보정 전 기준 랩 ", "Baseline before correction ") +
            baseLap.toFixed(3) +
            " s",
        ),
      );
      for (const [key, a, b, lap] of probes) {
        const [label, unit] = {
          air: [t("기온", "Air"), "°C"],
          mass: [t("차 무게", "Mass"), " kg"],
          wind: [
            t("풍속", "Wind") + " (" + Math.round(direction) + "°)",
            " m/s",
          ],
        }[key];
        const value = lap - baseLap;
        const line = el("div", "lap-probe"),
          bar = el("div", "lap-axis"),
          fill = el("i");
        line.append(
          el(
            "span",
            "",
            label + "  " + +a.toFixed(2) + " → " + +b.toFixed(2) + unit,
          ),
          el("b", "", signed(value)),
        );
        fill.style.width = (50 * Math.abs(value)) / max + "%";
        fill.style[value < 0 ? "right" : "left"] = "50%";
        fill.style.background = value < 0 ? "var(--mint)" : "#ff925c";
        bar.append(fill);
        out.append(line, bar);
      }
      hint(
        out,
        t(
          "왼쪽은 단축, 오른쪽은 증가입니다. 주행선·출력 사용 구간·풍향을 고정한 물리 모델 실험으로 표시 랩과 기준이 다릅니다.",
          "Left is quicker, right slower. Fixed line, deployment zones and wind direction. The physics baseline differs from the displayed lap.",
        ),
      );
      run.remove();
    } catch {
      out.textContent = t(
        "계산에 실패했습니다. 다시 시도해 주세요.",
        "Calculation failed. Please retry.",
      );
      run.disabled = false;
    }
  });
  lab.append(run, out);
}
