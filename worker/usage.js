import { storageDomain } from "./storage-domains.js";
const labels = {
  home: "홈",
  simulation: "랩 비교",
  garage: "차고",
  strategy: "전략",
  setup: "셋업",
  bop: "BoP",
  racing: "일정",
  "grand-prix": "그랑프리",
  play: "출발",
  pick: "우승 예측",
  finish: "완주",
  copy: "링크 복사 시도",
  invite: "도전장 복사 시도",
  save: "이미지 저장 시도",
};
const cap = 1000;
const day = (ms) => new Date(ms + 9 * 3600000).toISOString().slice(0, 10);
const key = (date) => "live/diagnostics/usage/" + date + ".json";
const read = async (store, date) =>
  (await (await store.get(key(date)))?.json()) || {};
export async function countUsage(req, env) {
  const reject = (status) =>
    new Response(null, { status, headers: { "cache-control": "no-store" } });
  if (req.method !== "POST") return reject(405);
  if (
    req.headers.get("origin") !== new URL(req.url).origin ||
    req.headers.get("content-type") !== "application/json" ||
    req.headers.get("dnt") === "1" ||
    req.headers.get("sec-gpc") === "1"
  )
    return reject(403);
  if (Number(req.headers.get("content-length")) > 96) return reject(413);
  let body;
  try {
    const reader = req.body.getReader();
    let raw = "";
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      if (raw.length + value.length > 96) {
        reader.cancel();
        return reject(413);
      }
      raw += new TextDecoder().decode(value);
    }
    body = JSON.parse(raw);
  } catch {
    return reject(400);
  }
  if (
    typeof body?.event !== "string" ||
    !Object.hasOwn(labels, body.event) ||
    typeof body.first !== "boolean" ||
    Object.keys(body).length !== 2
  )
    return reject(400);
  const store = storageDomain(env.BUCKET, "diagnostics");
  if (!store?.atomic) return reject(503);
  const date = day(Date.now());
  try {
    const status = await store.atomic(async (tx) => {
      const data = await read(tx, date);
      if (data.total >= cap) return 429;
      data.total = (data.total || 0) + 1;
      data[body.event] = (data[body.event] || 0) + 1;
      if (body.first) data.browsers = (data.browsers || 0) + 1;
      await tx.put(key(date), JSON.stringify(data));
      return 204;
    });
    return reject(status);
  } catch {
    return reject(503);
  }
}
export async function usagePage(env) {
  const store = storageDomain(env.BUCKET, "diagnostics");
  const dates = Array.from({ length: 7 }, (_, i) =>
    day(Date.now() - i * 86400000),
  );
  const days = await Promise.all(dates.map((date) => read(store, date)));
  const row = (cells) =>
    "<tr>" + cells.map((c) => "<td>" + c + "</td>").join("") + "</tr>";
  return new Response(
    '<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>꽁보다 이용 통계</title><style>body{background:#101416;color:#eee;font:16px system-ui;max-width:900px;margin:5vh auto;padding:0 16px}div{overflow:auto}table{border-collapse:collapse;width:100%}td{padding:12px 9px;text-align:right;border-bottom:1px solid #34383b;white-space:nowrap}td:first-child{position:sticky;left:0;text-align:left;background:#101416}tr:nth-child(2){color:#55e3c4}p{line-height:1.7}</style><h1>최근 7일</h1><p>한국 시간 기준입니다. 브라우저는 하루 첫 상호작용을 기기 내 저장소로 구분한 추정치입니다. 나머지는 각 페이지에서 한 번씩 센 활동 건수입니다.</p><div><table>' +
      row([
        "항목",
        ...dates.map((d, i) => d.slice(5) + (days[i].total >= cap ? "*" : "")),
      ]) +
      Object.entries({ browsers: "브라우저 추정", ...labels })
        .map(([id, label]) =>
          row([label, ...days.map((d) => Number(d[id] || 0))]),
        )
        .join("") +
      "</table></div><p>* 일일 " +
      cap +
      "건 도달 후 집계 중단. 추적 거부, 저장소 차단, 중복 탭 및 자동 요청으로 오차가 생길 수 있습니다.</p></html>",
    {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "private, no-store",
        "x-robots-tag": "noindex",
      },
    },
  );
}

export function usageClient(page) {
  if (
    navigator.globalPrivacyControl ||
    navigator.doNotTrack === "1" ||
    navigator.webdriver
  )
    return;
  const sent = new Set();
  let stopped = false,
    queue = Promise.resolve();
  function record(event) {
    if (document.hidden || sent.has(event)) return;
    sent.add(event);
    queue = queue
      .then(async () => {
        if (stopped) return;
        const day = new Date(Date.now() + 32400000).toISOString().slice(0, 10);
        const key = "kb-active-day";
        let first = false;
        try {
          first = localStorage.getItem(key) !== day;
        } catch {}
        const res = await fetch("/api/usage", {
          method: "POST",
          credentials: "omit",
          referrerPolicy: "origin",
          headers: { "content-type": "application/json" },
          keepalive: true,
          body: JSON.stringify({ event, first }),
        });
        if (res.status === 429) stopped = true;
        if (res.ok && first)
          try {
            localStorage.setItem(key, day);
          } catch {}
      })
      .catch(() => {});
  }
  function active(e) {
    if (e.isTrusted) record(page);
  }
  for (const type of ["pointerdown", "keydown", "wheel"])
    window.addEventListener(type, active, {
      once: true,
      passive: true,
      capture: true,
    });
  if (page !== "grand-prix") return;
  document.addEventListener(
    "click",
    (e) => {
      const btn = e.target.closest("#gp button");
      if (!btn || !e.isTrusted) return;
      record(page);
      if (btn.dataset.pick) {
        record("pick");
        record("play");
      }
      if (["invite", "copy", "save", "play"].includes(btn.id)) record(btn.id);
    },
    true,
  );
  const report = document.querySelector("#report");
  if (report)
    new MutationObserver(() => {
      if (!report.hidden && sent.has(page)) record("finish");
    }).observe(report, { attributes: true, attributeFilter: ["hidden"] });
}
