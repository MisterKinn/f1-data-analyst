import { test } from "node:test";
import assert from "node:assert/strict";
import { comparePlans } from "../worker/gp-pace.js";
import { lapsimRace } from "../worker/lapsim/race-data.js";
import { raceLaps } from "../worker/lapsim/race-pace.js";
import { grandPrix, grandPrixPage } from "../worker/grand-prix.js";
import { archive } from "../worker/gp-replay-data.js";
test("each full-distance plan resets wear at pit stops and totals integer milliseconds", () => {
  for (const tr of Object.values(lapsimRace.tracks)) {
    for (const rain of [
      0,
      Math.round(tr.laps * 0.4),
      Math.round(tr.laps * 0.7),
    ]) {
      const [one, two] = comparePlans(raceLaps, tr, 90, rain, 2, 5);
      for (const [i, plan] of [one, two].entries()) {
        assert.equal(plan.laps.length, tr.laps);
        assert.equal(plan.laps.filter((l) => l.pit).length, i + 1);
        assert.ok(plan.laps.every((l) => l.ms > 0 && (!l.pit || l.age === 0)));
        assert.equal(
          plan.total,
          plan.laps.reduce((s, l) => s + l.ms, 0),
        );
        if (!rain)
          assert.deepEqual(
            plan.laps.map((l) => l.ms),
            raceLaps(tr, 90, plan.stints).map((l) => Math.round(l.time * 1000)),
          );
      }
      if (rain) {
        assert.equal(one.laps[rain - 1].compound, "M");
        assert.equal(one.laps[rain + 1].compound, "I");
        assert.equal(two.laps[rain - 1].compound, "I");
        const fast = comparePlans(raceLaps, tr, 90, rain, 0, 5);
        assert.ok(fast[0].total < one.total);
        assert.equal(fast[1].total, two.total);
      }
    }
  }
});
test("fuel and surface trend, wear, pit loss and rain assumptions are applied once", () => {
  const tr = {
    raceRatio: 1,
    slope: -0.05,
    laps: 50,
    wear: { MEDIUM: 0.1, HARD: 0.05 },
    offset: { HARD: 0.2 },
    pitLoss: 20,
  };
  const [dry] = comparePlans(raceLaps, tr, 100, 0, 0, 25);
  assert.equal(dry.laps[1].ms, 100050);
  assert.equal(dry.laps[25].ms, 118950);
  const [wet] = comparePlans(raceLaps, tr, 100, 26, 2, 25);
  assert.equal(wet.laps[25].ms, 126250);
  assert.equal(wet.laps[27].ms, 128650);
});
test("compressed timelines reconstruct every sample including archived qualifying laps", () => {
  for (const s of [
    "",
    "entry=custom&entry=2026&before=202&track=monza",
    "entry=wec-lmh&entry=wec-lmdh",
    ...Object.keys(archive).map((track) => "preset=archive&track=" + track),
  ]) {
    const p = new URLSearchParams(s),
      race = grandPrix(p),
      html = grandPrixPage(p, "en", race);
    const data = JSON.parse(html.match(/id="gp-data">([^<]+)/)[1]);
    data.rows.forEach((r, i) => {
      let total = 0;
      assert.deepEqual(
        r.times.map((v) => (total += v)),
        race.rows[i].times,
      );
    });
    assert.equal(
      html.includes('id="pace"'),
      !race.replay && !s.startsWith("entry=wec"),
    );
    if (race.design) {
      assert.match(html, /Previous build 2\/0\/2/);
      assert.match(html, /Wing 2 → 1/);
    }
    assert.doesNotMatch(html.split("<script")[0], /[가-힣]/);
    new Function(html.match(/<script>(.*)<\/script>/s)[1]);
  }
});
