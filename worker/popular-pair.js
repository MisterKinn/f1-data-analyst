// Shared by the page and the static publisher. Keep the Pages payload bounded.
export function popularPair(track, car, rival) {
  if (track === 'monza' && car === '2027' && rival === '2026') return true;
  if (track === 'spa-francorchamps' && car === '2026' && rival === 'wec-lmh') return true;
  if (track === 'le-mans' && car === 'wec-lmh' && rival === 'wec-lmdh') return true;
  return ['monza','spa-francorchamps','silverstone','suzuka','monte-carlo'].includes(track) &&
    ((car === '2025' && rival === '2026') || (car === '2026' && rival === '2025'));
}
