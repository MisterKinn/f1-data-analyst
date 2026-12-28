import { grandPrix, challengeQuery, raceQuery } from "./grand-prix.js";
import { simulationPage, lapPreview } from "./simulation.js";
import { featuredRaces } from "./grid.js";

export function featuredPair(p) {
  return featuredRaces.find((row) =>
    ["track", "car", "vs"].every((key, i) => row[i] === p.get(key)),
  );
}
export function raceShare(path, p, race, en) {
  if (path === "/simulation") {
    const preview = lapPreview(p,en ? "en" : "ko");
    if (!preview) return;
    const pair = !preview.query.vs2 && featuredPair(p);
    const query = String(new URLSearchParams(preview.query));
    return {
      title: (pair ? pair[5]+" · "+pair[en ? 4 : 3] : preview.title) + " | LapSim",
      description: en ? "Compare simulated laps, sector gaps and corner speeds." : "모델 랩타임과 구간별 격차, 코너 속도를 비교해 보세요.",
      query,
      image: query + "&mode=lap",
    };
  }
  if (!race || !p.size) return;
  const challenge = p.get("challenge") === "1";
  const query = String(
    challenge
      ? challengeQuery(race)
      : raceQuery(
          race,
          race.track,
          p.get("from")?.match(/^[a-z0-9-]{1,60}$/)?.[0],
        ),
  );
  const winners = race.rows
    .filter((r) => r.total === race.rows[0].total)
    .map((r) => r.label)
    .join(" & ");
  const title = challenge
    ? en
      ? "Pick the winner"
      : "우승 차를 맞혀 보세요"
    : winners + (en ? " wins" : " 우승");
  return {
    title: title + " · " + race.track.toUpperCase(),
    description: race.rows
      .map((r) => r.label)
      .sort()
      .join(" × "),
    query,
    image: query,
    challenge,
  };
}

// A small dot-matrix typeface keeps the card independent of browser and font services.
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.-:+/?!";
const shapes =
  "7e1111117e 7f49494936 3e41414122 7f4141221c 7f49494941 7f09090901 3e41415172 7f0808087f 00417f4100 204040403f 7f08142241 7f40404040 7f020c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 2649494932 01017f0101 3f4040403f 1f2040201f 7f2018207f 6314081463 0304780403 6151494543 3e5149453e 00427f4000 4261514946 2141454b31 1814127f10 2745454539 3c4a494930 0171090503 3649494936 064949291e 0060600000 0808080808 0036360000 08083e0808 2010080402 0201510906 00005f0000".split(
    " ",
  );
function pixels(title, tag, lines) {
  const w = 1200,
    h = 630,
    stride = w * 3 + 1,
    raw = new Uint8Array(stride * h);
  const mint = [50, 228, 196],
    white = [245, 247, 249],
    dim = [154, 171, 181];
  function rect(x, y, width, height, color) {
    for (let i = y; i < y + height; i++) {
      let k = i * stride + x * 3 + 1;
      for (let j = 0; j < width; j++) {
        raw[k++] = color[0];
        raw[k++] = color[1];
        raw[k++] = color[2];
      }
    }
  }
  function label(str, x, y, size, color) {
    str = str.toUpperCase().replace(" · ", " - ").replace("*", " EST");
    size = Math.min(size, Math.floor((1150 - x) / (str.length * 6)));
    for (const c of str) {
      const glyph = shapes[letters.indexOf(c)];
      if (glyph)
        for (let i = 0; i < 5; i++) {
          const bits = parseInt(glyph.slice(2 * i, 2 * i + 2), 16);
          for (let j = 0; j < 7; j++)
            if (bits & (1 << j))
              rect(x + i * size, y + j * size, size, size, color);
        }
      x += size * 6;
    }
  }
  rect(0, 0, w, h, [12, 16, 19]);
  rect(0, 0, 17, h, mint);
  label("KONGBODA / MOTORSPORTS", 70, 54, 5, mint);
  for (let j = 0; j < 3; j++)
    for (let i = 0; i < 8; i++)
      if ((i + j) % 2) rect(976 + i * 20, 42 + j * 20, 20, 20, white);
  label(title, 70, 155, 12, white);
  label(tag, 70, 285, 5, dim);
  rect(70, 358, 1060, 2, [53, 68, 74]);
  lines.forEach((line, i) =>
    label(line, 70, 402 + 68 * i, 6, i === 0 ? mint : white),
  );
  return raw;
}
function chunk(name, bytes) {
  const out = new Uint8Array(12 + bytes.length),
    view = new DataView(out.buffer);
  view.setUint32(0, bytes.length);
  out.set(new TextEncoder().encode(name), 4);
  out.set(bytes, 8);
  let crc = -1;
  for (const b of out.subarray(4, -4)) {
    crc ^= b;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  view.setUint32(out.length - 4, ~crc);
  return out;
}
export async function raceCard(request) {
  if (!["HEAD", "GET"].includes(request.method))
    return new Response(null, { status: 405 });
  const p = new URL(request.url).searchParams,
    lap = p.get("mode") === "lap";
  let race;
  if (lap) {
    const preview = lapPreview(p,"en");
    if (preview) {
      const { track, vs } = preview.query;
      const rows = simulationPage({ ...preview.query, manual:preview.manual }, "en", null, null, vs)
        .map((r) => ({
          label: r.car
            .replace(/^2027 .*/, "F1 2027 EST")
            .replace(/^20(25|26)$/, "F1 $&")
            .replace("WEC Hypercar ", "WEC "),
          total: Math.round(r.lap * 1000),
        }))
        .sort((a, b) => a.total - b.total);
      race = { track, rows, count: 1 };
    }
  } else race = grandPrix(p);
  if (!race || race.rows.length < 2) return new Response(null, { status: 404 });
  const headers = {
    "content-type": "image/png",
    "cache-control": "public, max-age=3600, s-maxage=86400",
    "x-robots-tag": "noindex",
  };
  if (request.method === "HEAD") return new Response(null, { headers });
  const challenge = !lap && p.get("challenge") === "1",
    rows = race.rows;
  const tag =
    race.track +
    " / " +
    (race.replay
      ? "QUALIFYING REPLAY"
      : lap
        ? "LAPSIM"
        : race.count + " LAP SIMULATION");
  const lines = challenge
    ? rows
        .map((r) => r.label)
        .sort()
        .reduce((a, l, i) => {
          if (i % 2) a[a.length - 1] += "   /   " + l;
          else a.push(l);
          return a;
        }, [])
    : rows
        .slice(0, 3)
        .map(
          (r, i) =>
            (r.total === rows[0].total ? "P1" : "P" + (i + 1)) +
            "   " +
            r.label +
            "   " +
            (i
              ? "+" + ((r.total - rows[0].total) / 1000).toFixed(3)
              : (r.total / 1000).toFixed(3)) +
            " S",
        );
  const raw = pixels(
    challenge
      ? "PICK THE WINNER"
      : rows[0].total === rows[1].total
        ? "DEAD HEAT"
        : rows[0].label + " WINS",
    tag,
    lines,
  );
  const stream = new Blob([raw])
    .stream()
    .pipeThrough(new CompressionStream("deflate"));
  const data = new Uint8Array(await new Response(stream).arrayBuffer());
  return new Response(
    new Blob([
      new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
      chunk(
        "IHDR",
        new Uint8Array([0, 0, 4, 176, 0, 0, 2, 118, 8, 2, 0, 0, 0]),
      ),
      chunk("IDAT", data),
      chunk("IEND", new Uint8Array()),
    ]),
    { headers },
  );
}
