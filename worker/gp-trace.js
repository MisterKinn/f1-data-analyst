// Compare arrival times at equal distances. Ignore sub-20 ms jitter near crossings.
export function gapTrace(a, b, laps) {
  const n = a.times.length - 1,
    steps = n * laps;
  let sign = 0,
    previous = 0,
    crossing = null,
    peak = 1;
  const samples = [],
    passes = [],
    stride = Math.max(1, Math.ceil(steps / 500));
  for (let k = 0; k <= steps; k++) {
    const lap = Math.floor(k / n),
      i = k % n;
    const time = lap * a.lap + a.times[i],
      other = lap * b.lap + b.times[i];
    const gap = other - time;
    peak = Math.max(peak, Math.abs(gap));
    if (k % stride === 0 || k === steps)
      samples.push([+((k * 500) / steps).toFixed(2), gap]);
    if (sign && gap * sign < 0 && previous * sign >= 0) {
      const part = previous / (previous - gap);
      const dt = a.times[i || n] - a.times[(i || n) - 1];
      crossing = {
        time: time - (1 - part) * dt,
        x: ((k - 1 + part) * 500) / steps,
        leader: gap > 0 ? a : b,
      };
    }
    if (Math.abs(gap) >= 20) {
      if (crossing && sign * gap < 0) passes.push(crossing);
      sign = Math.sign(gap);
      crossing = null;
    }
    previous = gap;
  }
  return { samples, passes, peak };
}
