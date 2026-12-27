// /bop: WEC Hypercar 2026 BoP estimate (FIA/ACO stopped publishing it from Imola 2026).
// Data: worker/lapsim/bop-estimate-data.js (scripts/sim/bop-estimate.mjs). Text is authored in both
// languages here, so the page is marked data-no-translate.
import {translations} from './localization.js';
import {bopEstimate2026 as D} from './lapsim/bop-estimate-data.js';
import {bopLmgt3 as G} from './lapsim/bop-lmgt3-data.js';
import {bopElmsLmgt3 as E} from './lapsim/bop-elms-lmgt3-data.js';
import {bopVirtual as V} from './lapsim/bop-virtual-data.js';
import {bopImsa as I} from './lapsim/bop-imsa-data.js';
import {bopSensitivity as BS} from './lapsim/bop-sensitivity-data.js';
import {bopPlatform as BP} from './lapsim/bop-platform-data.js';
import {lapsimAllTracks} from './lapsim/tracks.js';
import {HYPERCARS, hypercarRanking} from './lapsim/hypercar-makers.js';
import {lapsimKernel} from './lapsim/kernel.js';
import {carsFor} from './lapsim/scenario.js';
import {trackLabel, trackOrder} from './simulator-controls.js';

if (!Object.hasOwn(translations, 'BoP 시뮬레이터')) translations['BoP 시뮬레이터'] = 'BoP simulator';

const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));

// Hypercar per maker (owner 2026-11-21): a BoPSim car row links to that maker's car in LapSim and SetupSim and shows its LapSim lap gap
// to the fastest car of the table (hypercar-makers.js: one maker list and one BoP for the three tools; laps from hypercarRanking, not copied)
// the car name first ("Alpine A480" is the grandfathered LMP1, not the Alpine maker car), then the make
const makerOf = name => { const n = String(name).toLowerCase(), w = n.split(/\s+/)[0], byName = HYPERCARS.find(m => m.name.toLowerCase().startsWith(n));
  return byName ? (byName.make ? byName : null) : HYPERCARS.find(m => m.make && m.make.toLowerCase().split(/\s+/)[0] === w) || null; };
let KB = null;
function makerLinks(trackId, names, t) {
  if (!trackId || !lapsimAllTracks[trackId]) return () => '';
  const cars = carsFor(trackId), lap = Object.fromEntries(hypercarRanking(KB ||= lapsimKernel(), trackId, lapsimAllTracks[trackId], cars).map(r => [r.key, r.lap]));
  const own = names.map(makerOf).filter(Boolean).map(m => lap['hyper-' + m.key]).filter(Number.isFinite), best = own.length ? Math.min(...own) : null;
  return name => { const m = makerOf(name), k = m && 'hyper-' + m.key; if (!k || !cars[k]) return '';
    const g = best != null && Number.isFinite(lap[k]) ? Math.round((lap[k] - best) * 1000) / 1000 : null;
    return ` <span class="bop-sd bop-links">${g == null ? '' : `${t('랩심', 'LapSim')} ${g === 0 ? t('최속', 'fastest') : (g > 0 ? '+' : '−') + Math.abs(g).toFixed(3) + ' s'} · `}<a href="/simulation?track=${encodeURIComponent(trackId)}&amp;car=${k}">${t('랩심', 'LapSim')}</a> · <a href="/setup?series=hypercar&amp;car=${m.key}&amp;track=${encodeURIComponent(trackId)}">${t('셋업', 'Setup')}</a></span>`; };
}
const NAMES = {IMOLA: ['이몰라 6시간', '6 Hours of Imola'], SPA: ['스파 6시간', '6 Hours of Spa'], LEMANS: ['르망 24시간', '24 Hours of Le Mans'], SAOPAULO: ['상파울루 6시간', '6 Hours of São Paulo'], COTA: ['론스타 르망 (COTA)', 'Lone Star Le Mans (COTA)'], FUJI: ['후지 6시간', '6 Hours of Fuji'], BARCELONA: ['바르셀로나 8시간', '8 Hours of Barcelona'], MONZA: ['몬자 6시간', '6 Hours of Monza'], LOSAIL: ['카타르 1812km', 'Qatar 1812km'], SILVERSTONE: ['실버스톤 6시간', '6 Hours of Silverstone'], BAHRAIN: ['바레인 8시간', '8 Hours of Bahrain']};
// IMSA GTP 2026 BoP published nearest before each WEC round (docs/lapsim-wec-bop.md). Shown for reference only:
// there is no season with both IMSA and WEC tables to learn the mapping, so it does not enter the estimate.
const IMSA = {
  daytona: {name: 'Daytona', cars: {'Aston Martin Valkyrie': [1030, 913], 'BMW M Hybrid V8': [1038, 903], 'Cadillac V-Series.R': [1033, 896]}},
  wg: {name: 'Watkins Glen', cars: {'Aston Martin Valkyrie': [1020, 914], 'BMW M Hybrid V8': [1030, 901], 'Cadillac V-Series.R': [1032, 903]}},
  ra: {name: 'Road America', cars: {'Aston Martin Valkyrie': [1020, 912], 'BMW M Hybrid V8': [1030, 906], 'Cadillac V-Series.R': [1053, 908]}},
};
const WEC_TRACK_EVENT = {IMOLA: 'imola', SPA: 'spa-francorchamps', LEMANS: 'le-mans', SAOPAULO: 'interlagos', COTA: 'austin', FUJI: 'fuji', BARCELONA: 'catalunya', MONZA: 'monza', LOSAIL: 'lusail', SILVERSTONE: 'silverstone', BAHRAIN: 'sakhir'};
const IMSA_FOR = {IMOLA: 'daytona', SPA: 'daytona', LEMANS: 'wg', SAOPAULO: 'wg', COTA: 'ra', FUJI: 'ra', BARCELONA: 'ra', MONZA: 'ra'};
const LAP = {IMOLA: 92, SPA: 125, LEMANS: 207, SAOPAULO: 86, COTA: 114, FUJI: 91, BARCELONA: 94, MONZA: 95, LOSAIL: 101, SILVERSTONE: 100, BAHRAIN: 110}; // typical race lap, s (Al Kamel 2026; Losail 2025)
// Picker (owner 2026-11-16): Series → Class → Year → Event. WEC from 2026 and ELMS 2026 (not published: estimated), IMSA (published every
// event: official tables, owner 2026-11-16). Other GT series (SRO GTWC/IGTC, DTM, N24/NLS, Asian LMS, Super GT) are out of scope. 2027 =
// projection. Second tab: virtual BoP of any circuit (scripts/sim/bop-virtual.mjs).
const R27 = P => (P?.events || []).map(e => e.event);
const SERIES = {wec: {name: ['FIA WEC', 'FIA WEC'], classes: {
  hypercar: {name: ['하이퍼카', 'Hypercar'], years: {2026: D.events.map(e => e.event), 2027: R27(D.projection2027)}},
  lmgt3: {name: ['LMGT3', 'LMGT3'], years: {2026: G.events.map(e => e.event), 2027: R27(G.projection2027)}}}},
  // ELMS (owner 2026-11-16): LMGT3 only (LMP2 is one spec car, LMP3 has never had a BoP); published tables shown as official
  elms: {name: ['ELMS', 'ELMS'], classes: {lmgt3: {name: ['LMGT3', 'LMGT3'], years: {2026: E.events.map(e => e.event), 2027: R27(E.projection2027)}}}},
  // IMSA (owner 2026-11-16): published every event, shown as the official table (scripts/sim/data/imsa-bop.json)
  imsa: {name: ['IMSA', 'IMSA'], classes: Object.fromEntries([['gtp', 'GTP'], ['gtd', 'GTD PRO · GTD']].map(([c, n]) => [c, {name: [n, n],
    years: Object.fromEntries([...new Set(I.events.map(e => e.year))].sort((a, b) => b - a).map(y => [y, I.events.filter(e => e.year === y && Object.keys(e[c]).length).map(e => e.event)]).filter(([, v]) => v.length))}]))}};
const IMSA_NAMES = {DAYTONA: ['데이토나 24시간', 'Rolex 24 at Daytona'], SEBRING: ['세브링 12시간', '12 Hours of Sebring'], LONGBEACH: ['롱비치', 'Long Beach'], LAGUNA: ['라구나 세카', 'Laguna Seca'], DETROIT: ['디트로이트', 'Detroit'],
  WATKINS: ['왓킨스 글렌 6시간', 'Six Hours of The Glen'], CTMP: ['모스포트(CTMP)', 'Mosport (CTMP)'], ROADAMERICA: ['로드 아메리카', 'Road America'], VIR: ['VIR', 'VIR'], INDY: ['인디애나폴리스', 'Indianapolis'], PETIT: ['쁘띠 르망', 'Petit Le Mans']};
const ELMS_NAMES = {BARCELONA: ['바르셀로나 4시간', '4 Hours of Barcelona'], PAULRICARD: ['르 카스텔레 4시간', '4 Hours of Le Castellet'], IMOLA: ['이몰라 4시간', '4 Hours of Imola'], SPA: ['스파 4시간', '4 Hours of Spa-Francorchamps'], SILVERSTONE: ['실버스톤 4시간', '4 Hours of Silverstone'], PORTIMAO: ['포르티망 4시간', '4 Hours of Portimão']};

const css = `.bop-fun-head td{padding-top:18px;color:var(--muted);font-weight:600;border-top:2px solid var(--line)}.bop-chips{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px;padding:0;list-style:none}.bop-chips a{display:inline-flex;min-height:44px;align-items:center;padding:0 14px;border:1px solid var(--line,#333);border-radius:999px;text-decoration:none}.bop-chips a[aria-current]{background:var(--accent,#3dd6b5);color:#000;border-color:transparent}
.bop-wrap{overflow-x:auto;max-width:100%;-webkit-overflow-scrolling:touch}@media(max-width:760px){.bop-table:not(.bop-cards) td{white-space:normal}}.bop-table{width:100%;border-collapse:collapse;font-variant-numeric:tabular-nums;table-layout:auto}.bop-table th,.bop-table td{padding:8px 8px;border-bottom:1px solid var(--line,#333);text-align:right}.bop-table th{white-space:normal;vertical-align:bottom;font-size:.86em;line-height:1.3;word-break:keep-all;overflow-wrap:normal;min-width:4.5em}.bop-table th:first-child{min-width:0}.bop-table td{white-space:nowrap}.bop-table td:first-child{white-space:normal}.bop-table td>span{white-space:nowrap}
@media(max-width:760px){.bop-table.bop-cards thead{display:none}.bop-table.bop-cards,.bop-table.bop-cards tbody{display:block}.bop-table.bop-cards tr{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px 14px;padding:14px 0;border-bottom:1px solid var(--line,#333)}.bop-table.bop-cards td{display:block;min-width:0;padding:0;border:0;text-align:left;white-space:normal;overflow-wrap:anywhere;word-break:keep-all}.bop-table.bop-cards td>span,.bop-table.bop-cards td span{white-space:normal}.bop-table.bop-cards td::before{content:attr(data-l);display:block;color:var(--muted,#999);font-size:.78em;line-height:1.35;margin-bottom:2px}.bop-table.bop-cards td:first-child{grid-column:1/-1;display:block;text-align:left;font-weight:700;font-size:1.05em}.bop-table.bop-cards td:first-child::before{content:none}.bop-table.bop-cards .bop-sd{display:inline}}
@media(max-width:380px){.bop-table.bop-cards tr{grid-template-columns:1fr}}.bop-table th:first-child,.bop-table td:first-child{text-align:left}.bop-sd{color:var(--muted,#999);font-size:.85em}.bop-cls{font-size:.75em;padding:1px 6px;border-radius:6px;border:1px solid var(--line,#333);margin-left:6px}
.bop-pick select{min-height:44px}.bop-tabs{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 20px;border-bottom:1px solid var(--line);padding-bottom:8px}.bop-tabs button{min-height:44px;padding:0 16px;border:1px solid var(--line);border-radius:999px;background:var(--surface);color:var(--muted);font:inherit;font-weight:700;cursor:pointer;display:inline-flex;align-items:center}.bop-tabs button[aria-selected="true"]{border-color:var(--mint);color:var(--text);box-shadow:inset 0 0 0 1px var(--mint)}.bop-tabs button:focus-visible{outline:2px solid var(--mint);outline-offset:2px}
.bop-calc{display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:12px;align-items:end}.bop-calc label{display:grid;gap:4px;min-width:0}.bop-calc input,.bop-calc select{width:100%;min-width:0;box-sizing:border-box}.bop-out{font-size:1.4em;font-weight:600}`;

export function bopPage(params = {}, lang = 'ko') {
  const en = lang === 'en', t = (ko, eng) => esc(en ? eng : ko);
  // two tabs (owner 2026-11-16): real BoP of this year's races, virtual BoP of any circuit
  // two tabs (owner 2026-11-16): the same pill tabs as the lap simulator; both panels are in the page, so switching does not reload
  const virt = params.mode === 'virtual', tab = (id, label) => `<button type="button" role="tab" id="bop-tab-${id}" aria-controls="bop-panel-${id}" aria-selected="${(id === 'virtual') === virt}" tabindex="${(id === 'virtual') === virt ? 0 : -1}">${label}</button>`;
  return `<style>${css}</style><div data-no-translate><div class="bop-tabs" role="tablist" aria-label="BoP">${tab('real', t('대회별 BoP · 공개/추정', 'Event BoP · published / estimated'))}${tab('virtual', t('가상 BoP', 'Virtual BoP'))}</div>
<div id="bop-panel-real" role="tabpanel" aria-labelledby="bop-tab-real"${virt ? ' hidden' : ''}>${realPanel(params, t, en)}</div><div id="bop-panel-virtual" role="tabpanel" aria-labelledby="bop-tab-virtual"${virt ? '' : ' hidden'}>${virtualPage(params, t, en)}</div>
<script>(function(){var b=[document.getElementById('bop-tab-real'),document.getElementById('bop-tab-virtual')],p=[document.getElementById('bop-panel-real'),document.getElementById('bop-panel-virtual')];
function show(i,f){b.forEach(function(x,j){x.setAttribute('aria-selected',String(i===j));x.tabIndex=i===j?0:-1;p[j].hidden=i!==j;});if(f)b[i].focus();try{var u=new URL(location.href);if(i)u.searchParams.set('mode','virtual');else u.searchParams.delete('mode');history.replaceState(null,'',u.pathname+u.search);}catch(e){}}
b.forEach(function(x,i){x.addEventListener('click',function(){show(i)});});b[0].parentNode.addEventListener('keydown',function(e){if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(b[0].getAttribute('aria-selected')==='true'?1:0,true);}});})();</script></div>`;
}

function realPanel(params, t, en) {
  const pick = (obj, v) => Object.hasOwn(obj, String(v || '').toLowerCase()) ? String(v).toLowerCase() : Object.keys(obj)[0];
  // one Series · Class dropdown (owner 2026-11-16): sc = "series.class"; series/class still accepted for old links
  const [scS, scC] = String(params.sc || '').split('.'), sid = pick(SERIES, scS || params.series), S = SERIES[sid], cid = pick(S.classes, scS ? scC : params.class), C = S.classes[cid];
  const year = Object.hasOwn(C.years, String(params.year)) ? String(params.year) : sid === 'imsa' ? Object.keys(C.years).at(-1) : Object.keys(C.years)[0], evs = C.years[year];
  const evId = evs.find(e => e.toLowerCase() === String(params.event || '').toLowerCase()) || evs[0];
  const proj = year === '2027';
  const ev = (proj ? D.projection2027.events : D.events).find(e => e.event === evId);
  // dropdowns like the LapSim controls (owner 2026-11-16); changing one level resets the levels below it
  const sel = (name, label, items) => `<label>${label}<select name="${name}" data-bop-pick>${items.map(([v, txt, on]) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${txt}</option>`).join('')}</select></label>`;
  const chips = `<form class="bop-calc bop-pick" method="get" action="/bop">${sel('sc', t('시리즈 · 클래스', 'Series · class'), Object.entries(SERIES).flatMap(([k, x]) => Object.entries(x.classes).map(([c, y]) => [k + '.' + c, esc((en ? x.name[1] : x.name[0]) + ' ' + (en ? y.name[1] : y.name[0])), k === sid && c === cid])))}
${sel('year', t('연도', 'Year'), Object.keys(C.years).map(y => [y, y === '2027' ? `2027 ${t('(전망)', '(projection)')}` : y, y === year]))}
${sel('event', t('대회', 'Event'), evs.map(e => [e.toLowerCase(), t(...(sid === 'elms' ? ELMS_NAMES : sid === 'imsa' ? IMSA_NAMES : NAMES)[e]), e === evId]))}<noscript><button class="pill">${t('보기', 'Show')}</button></noscript></form>
<script>(function(){var f=document.currentScript.previousElementSibling,o=['sc','year','event'];f.addEventListener('change',function(e){var i=o.indexOf(e.target.name);o.slice(i+1).forEach(function(n){var s=f.elements[n];if(s)s.disabled=true;});f.submit();});})();</script>`;
  if (sid === 'imsa') return imsaPage({cid, year, ev: I.events.find(e => String(e.year) === String(year) && e.event === evId), name: t(...IMSA_NAMES[evId]) + ' ' + esc(year), chips, t});
  if (cid === 'lmgt3') { const GG = sid === 'elms' ? E : G; return lmgt3Page({G: GG, N: sid === 'elms' ? ELMS_NAMES : NAMES, label: S.name[0], ev: (proj ? GG.projection2027.events : GG.events).find(e => e.event === evId), proj, chips, t, en}); }
  return hyperPage({ev, S, C, year, proj, chips, t});
}

// WEC Hypercar table; also drawn for the virtual tab with o.virtual (owner 2026-11-16: same format in both tabs)
function hyperPage(o) {
  const {ev, S, C, year, proj, chips, t, ip = ''} = o;
  const im = o.virtual ? {name: '–', cars: {}} : IMSA[IMSA_FOR[ev.event]] || {name: '', cars: {}};
  const calcCars = Object.entries(ev.cars).sort((a, b) => a[0].localeCompare(b[0])), cars = calcCars;
  const pct = x => x == null ? '–' : (x > 0 ? '+' : '') + x.toFixed(2) + '%';
  // method per cell (W6-F Gate G): peak power carried from the last published setting of the same spec, everything else the site model
  const carry = c => c.method?.kW === 'carry', tag = x => typeof x === 'string' ? `· ${x}` : x.method ? ` · ${t('모델', 'model')}` : '';
  // column heads, also the labels of the phone card view (owner 2026-11-15: no sideways scroll)
  const H = [t('차량', 'Car'), t('최소 무게 kg', 'Min weight kg'), t('최대 출력 kW', 'Max power kW'), t('파워 게인 (250 km/h 이상)', 'Power gain (above 250 km/h)'), t('스틴트 에너지 MJ', 'Stint energy MJ'), t('페이스 (필드 중앙값 대비)', 'Pace vs field median'), t('최고속 (필드 대비)', 'Top speed vs field'), t('최장 그린 스틴트', 'Longest green stint'), `IMSA 2026 (${esc(im.name)})`];
  const ml = makerLinks(o.track ?? WEC_TRACK_EVENT[ev.event], cars.map(([m]) => m), t);
  const rows = cars.map(([m, c]) => `<tr><td>${esc(m)}<span class="bop-cls">${c.cls.toUpperCase()}</span>${ml(m)}${c.spec && c.spec !== 'base' ? ` <span class="bop-sd">${esc(c.spec)}</span>` : ''}${c.learned ? '' : ` <span class="bop-sd">${c.spec && c.spec !== 'base' ? t('새 사양: 2025 수준 + 학습한 에보 효과', 'new spec: 2025 level + learned Evo effect') : t('신규 차량', 'new car')}</span>`}</td>
<td data-l="${H[1]}"><span>${c.kg} <span class="bop-sd">±${c.sd.kg}${tag(c)}</span></span></td><td data-l="${H[2]}"><span>${c.kW} <span class="bop-sd">${carry(c) ? tag(t('공개값 이월: 2025 바레인', 'carried: Bahrain 2025 published')) : '±' + c.sd.kW + tag(c)}</span></span></td><td data-l="${H[3]}"><span>${c.above250 > 0 ? '+' : ''}${c.above250}% <span class="bop-sd">${carry(c) ? tag(t('공개값 이월', 'carried')) : '±' + c.sd.above250}</span></span></td><td data-l="${H[4]}">${c.MJ}${c.method ? ` <span class="bop-sd">${tag(t('모델', 'model'))}</span>` : ''}</td>
<td data-l="${H[5]}">${pct(c.evidence.pacePct)}</td><td data-l="${H[6]}">${pct(c.evidence.speedPct)}</td><td data-l="${H[7]}">${c.evidence.longestGreenStint ?? '–'}</td><td data-l="${H[8]}">${im.cars[m] ? `${im.cars[m][0]} kg · ${im.cars[m][1]} MJ` : '–'}</td></tr>`).join('');
  // owner 2026-11-16: the for-fun cars sit under the field in the same table, not in their own section
  const F = !proj && !o.virtual && (D.fun || []).find(x => x.event === ev.event), fr = F ? Object.entries(F.cars) : [];
  const funRows = fr.length ? `<tr class="bop-fun-head"><td colspan="${H.length}">${t('재미로: 이 차들이 이 대회에 나온다면 (가상)', 'Just for fun: if these cars raced here (hypothetical)')}</td></tr>` + fr.map(([m, x]) => `<tr class="bop-fun"><td>${esc(m)}<span class="bop-cls">${x.cls.toUpperCase()}</span> <span class="bop-sd">${esc(x.from)}</span>${ml(m)}</td>
<td data-l="${H[1]}">${x.kg}</td><td data-l="${H[2]}">${x.kW}</td><td data-l="${H[3]}">${x.above250 > 0 ? '+' : ''}${x.above250}%</td><td data-l="${H[4]}">${x.MJ}</td><td data-l="${H[5]}">${x.levelPct > 0 ? '+' : ''}${x.levelPct}%${x.gapPct ? ` <span class="bop-sd">${t('한도에서도', 'at the limits still')} ${x.gapPct > 0 ? '+' : ''}${x.gapPct}%</span>` : ''}</td><td data-l="${H[6]}">–</td><td data-l="${H[7]}">–</td><td data-l="${H[8]}">–</td></tr>`).join('') : '';
  const csv = [['event', 'car', 'class', 'spec', 'kind', 'min_weight_kg', 'kg_sd', 'max_power_kW', 'kW_sd', 'power_gain_above_250_pct', 'gain_sd', 'stint_energy_MJ', 'pace_vs_median_pct', 'top_speed_vs_field_pct', 'longest_green_stint', 'imsa_2026', 'power_method']]
    .concat(cars.map(([m, c]) => [ev.event, m, c.cls.toUpperCase(), c.spec || 'base', 'estimate', c.kg, c.sd.kg, c.kW, c.sd.kW, c.above250, c.sd.above250, c.MJ, c.evidence.pacePct, c.evidence.speedPct, c.evidence.longestGreenStint, im.cars[m] ? `${im.cars[m][0]} kg ${im.cars[m][1]} MJ` : '', carry(c) ? 'carried: Bahrain 2025 published' : 'model']))
    .concat(fr.map(([m, x]) => [ev.event, m, x.cls.toUpperCase(), x.from, 'for fun (hypothetical)', x.kg, '', x.kW, '', x.above250, '', x.MJ, x.levelPct, '', '', '']));
  const h = o.hold || D.holdout2025, k = D.coefficients, lap0 = o.lap ?? LAP[ev.event];
  const opts = calcCars.map(([m]) => `<option>${esc(m)}</option>`).join('');
  // W9 Gate G (mass + power pass): the simulator sensitivity of this track and class replaces the learned % response where the sweep has it
  const sens = BS[o.track ?? WEC_TRACK_EVENT[ev.event]], sv = c => sens?.['wec-' + c.cls]?.default;
  const calc = Object.fromEntries(calcCars.map(([m, x]) => { const v = sv(x); return [m, v ? [x.kg, x.kW, v.mass.a, v.mass.b, v.power.a, v.power.b] : [x.kg, x.kW]]; }));
  const simCalc = calcCars.some(([, x]) => sv(x));
  return `<section class="hero"><h1>${t(...S.name)} ${t(...C.name)} ${t('BoP 시뮬레이터', 'BoP simulator')}</h1>
<p class="lead">${o.lead ?? t('FIA·ACO는 2026 이몰라부터 WEC 하이퍼카 BoP를 공개하지 않습니다. 2024~2026 알카멜 공식 타이밍의 모든 랩과 2024~2025 공개 BoP로 차가 BoP에 어떻게 반응하는지 학습해, 대회별 BoP를 거꾸로 추정했습니다. 공식 값이 아닙니다.', 'From Imola 2026 the FIA and ACO no longer publish the WEC Hypercar BoP. We learned how cars respond to BoP from every Al Kamel lap of 2024–2026 and the published 2024–2025 tables, then worked each 2026 event backwards. These are estimates, not official values.')}</p></section>
<section class="panel" aria-label="${t('대회 선택', 'Choose an event')}">${chips}</section>
<section class="panel"><h2>${o.name ?? t(...NAMES[ev.event])} · ${o.title ?? proj ? (ev.measured ? t('2027 추정 BoP (경기 후 재학습)', '2027 estimated BoP (refit after the race)') : t('2027 BoP 전망', '2027 BoP projection')) : t('2026 추정 BoP', '2026 estimated BoP')}</h2>
${!proj && !o.virtual && D.label ? `<p class="fine">${t(D.label.ko, D.label.en)}</p>` : ''}
<div class="bop-wrap"><table class="bop-table bop-cards"><thead><tr>${H.map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${rows}${funRows}</tbody></table></div>
<p><button type="button" class="pill" id="${ip}bop-csv">${t('CSV 내보내기', 'Export CSV')}</button></p>
<p class="fine">${o.note ?? t('± 는 추정의 1시그마 범위입니다. 페이스는 그 모델 최상위 차의 레이스 상위 20% 랩(예선 랩과 0.6% 이내면 6:4로 섞음), 음수가 빠름. IMSA 값은 참고용이며 추정에 넣지 않았습니다(같은 시즌 IMSA·WEC 표가 함께 있는 해가 없어 둘의 관계를 학습할 수 없음). 포르쉐 팩토리는 2026 WEC에 없습니다.', '± is the one-sigma range. Pace: best car of the model, mean of its fastest 20 % race laps (mixed 6:4 with qualifying when the two agree within 0.6 %); negative is faster. IMSA values are reference only and not used: no season has both tables, so the mapping cannot be learned. The Porsche factory team is not in WEC 2026.')}</p>
${fr.length ? `<p class="fine">${t('공식 표와 무관한 가상의 값입니다. 포르쉐 963은 2025 WEC, 람보르기니 SC63·이소타 프라스키니는 2024 WEC의 학습 수준(음수가 빠름), 글리켄하우스·반월·알핀 A480은 2021~2023 WEC에서 같이 달린 차를 거쳐 옮긴 수준, 아큐라 ARX-06은 IMSA에서 같이 달린 차(포르쉐·캐딜락·BMW·애스턴마틴)와의 차이로 옮겼습니다(IMSA BoP 영향 포함). 이 대회 하이퍼카 평균 BoP에서 필드와 같은 페이스가 되도록 무게와 출력을 반반 바꿨습니다. 2026 필드의 에보 업데이트는 이 차들 수준에 들어 있지 않습니다.', 'Hypothetical, not part of any official table. Level learned in WEC (Porsche 963: 2025, Lamborghini SC63 and Isotta Fraschini: 2024; negative = faster); Glickenhaus, Vanwall and Alpine A480 carried over from 2021–2023 through the cars they raced; Acura ARX-06 carried over from IMSA through the cars it raced against there (Porsche, Cadillac, BMW, Aston Martin; IMSA BoP included). From this event\'s Hypercar average, weight and power are changed half each until the car matches the field. The 2026 field\'s Evo updates are not in these cars\' levels.')}</p>` : ''}</section>
${(() => { const P = D.projection2027, E = D.evo; if (!P || !proj) return ''; 
  return `<section class="panel"><h2>${t('2027 전망 방법', 'How 2027 is projected')}</h2>
<p class="fine">${t('9개 라운드 모두: 경기 전에는 직전 추정치와 같은 서킷의 최신 값을 반반 섞어 전망하고, 경기가 끝나면 그 경기의 알카멜 랩으로 다시 추정한 뒤 남은 라운드를 다시 전망합니다(매일 자동 갱신 워크플로).', 'All nine rounds: before a race, the latest estimate mixed half-and-half with the newest value at the same track; after the race, re-estimated from its Al Kamel laps, and the rounds still to come are projected again (daily refresh workflow).')}</p>
<p class="fine">${t('출발점: 2026 몬차 추정치. 2027에 에보를 쓰는 차(페라리 499P 세 개의 에보 조커, 애스턴마틴 발키리 첫 에보, 푸조 9X8 계획)는 학습한 에보 효과(', 'Starting point: the Monza 2026 estimate. Cars with a 2027 Evo (Ferrari 499P three Evo jokers, Aston Martin Valkyrie first jokers, Peugeot 9X8 planned) get the BoP change that cancels the learned Evo effect (')}${E.shift}% ${t('랩)를 상쇄하는 BoP 변화를 무게와 출력에 반반 넣었습니다. 에보 효과: 2024→2025에 새 사양을 쓴 차의 수준 변화', 'lap), split between weight and power. Evo effect: level change from 2024 to 2025 for cars with a new spec')} ${E.withEvo}% ${t('대 없는 차', 'vs without')} ${E.without}% (${E.n[0]}/${E.n[1]} ${t('대', 'cars')}), ${t('표본이 적어 절반으로 줄여 씀', 'halved because the sample is small')}: ${esc(E.cases.join(', '))}.</p></section>`; })()}
<section class="panel"><h2>${t('BoP가 바뀌면 랩타임은?', 'What does a BoP change do to the lap?')}</h2>
<div class="bop-calc"><label>${t('차량', 'Car')}<select id="${ip}bop-car">${opts}</select></label><label>${t('무게 변화 (kg)', 'Weight change (kg)')}<input id="${ip}bop-dkg" type="number" value="10" step="1"></label><label>${t('출력 변화 (kW)', 'Power change (kW)')}<input id="${ip}bop-dkw" type="number" value="0" step="1"></label><p class="bop-out" id="${ip}bop-out" role="status" aria-live="polite"></p></div>
${simCalc ? `<p class="fine"><strong>${t('시뮬레이터 민감도, 실측 아님', 'Simulator sensitivity, not measured')}</strong> · ${t('꽁보다 랩 시뮬레이터로 이 서킷에서 무게(−20~+40 kg)와 출력(−30~+30 kW)을 하나씩 바꿔 계산한 랩 변화입니다(Δ랩 = a·Δx + b·Δx²). 질량+출력 검증 통과: MAE 0.272 ± 0.020 %p, 무변화 0.311 ± 0.026 %p; 개선 0.040 ± 0.015 %p (실제 BoP 변화 100행, 경기쌍 12개). 다만 2024 대회만 보면 개선 0.020 ± 0.020 %p로 아슬아슬합니다. 에너지 포함 검증은 탈락해(24행, 경기쌍 3개) 스틴트 에너지는 보여 주지 않습니다.', 'Lap change from the Kongboda lap simulator at this circuit, one lever at a time: weight −20 to +40 kg, power −30 to +30 kW (Δlap = a·Δx + b·Δx²). Mass + power gate passed: MAE 0.272 ± 0.020 pp vs no change 0.311 ± 0.026 pp; gain 0.040 ± 0.015 pp (100 real BoP-change rows, 12 event pairs). On 2024 events alone the pass is narrow: gain 0.020 ± 0.020 pp. The energy-inclusive gate is rejected (24 rows, 3 event pairs), so stint energy is not shown.')}</p>` : `<p class="fine">${t('학습한 반응: 무게 1% → 랩 +', 'Learned response: 1 % weight → lap +')}${k.a}% · ${t('출력 1% → 랩 ', '1 % power → lap ')}${k.b}% (${t('2024~2025 모든 대회, 모델·시즌별 고정효과 제거 후 회귀; Wolfram LinearModelFit로 재확인: 무게 0.188±0.031, 출력 −0.080±0.019, R² 0.41', 'all 2024–2025 events, regression within each model and season; checked with Wolfram LinearModelFit: weight 0.188±0.031, power −0.080±0.019, R² 0.41')}). ${t('기준 랩', 'Base lap')} ${lap0} s.</p>`}</section>
${(() => { const P = BP.wec?.[o.track ?? WEC_TRACK_EVENT[ev.event]]; if (!P) return '';
  const s2 = x => x == null ? '–' : (x > 0 ? '+' : x < 0 ? '−' : '') + Math.abs(x).toFixed(2) + ' s', rows = ['qualifying', 'race'].filter(k => P[k]).map(k => `<tr><td>${k === 'qualifying' ? t('예선', 'Qualifying') : t('결승', 'Race')}</td><td>${s2(P[k].measured)} <span class="bop-sd">(${P[k].events} ${t('대회', 'events')})</span></td><td>${s2(P[k].sim)}</td><td>${P[k].wrong == null ? '–' : P[k].wrong ? '✗' : '✓'}</td></tr>`).join('');
  return `<section class="panel"><h2>${t('LMH 대 LMDh: 실측과 시뮬레이터 (진단)', 'LMH vs LMDh: measured vs simulator (diagnostic)')}</h2>
<div class="bop-wrap"><table class="bop-table"><thead><tr><th></th><th>${t('실측 차이 (중앙값)', 'Measured gap (median)')}</th><th>${t('시뮬레이터', 'Simulator')}</th><th>${t('부호 일치', 'Same sign')}</th></tr></thead><tbody>${rows}</tbody></table></div>
<p class="fine">${t('LMH 랩 − LMDh 랩, 음수면 LMH가 빠름. 마른 노면 대회의 공식 타이밍(제조사별 중앙값)과 꽁보다 랩 시뮬레이터 비교입니다. 시뮬레이터 점검용이며 BoP 추정에는 쓰지 않습니다. 결승 값에는 레이스 요인도 섞여 있습니다.', 'LMH lap minus LMDh lap, negative = LMH faster. Official timing of dry events (median over makers) next to the Kongboda lap simulator. A check of the simulator, not used in the BoP estimate. Race values also contain race effects.')}</p></section>`; })()}
${o.acc ?? `<section class="panel"><h2>${t('얼마나 맞나', 'How accurate is it')}</h2>
<p>${t('2025 대회를 하나씩 숨기고 같은 방법으로 추정해 실제 공개 BoP와 비교했습니다', 'Each 2025 event was hidden and estimated the same way, then compared with the published BoP')} (${h.cases} ${t('건', 'cases')}).</p>
<div class="bop-wrap"><table class="bop-table"><thead><tr><th></th><th>kg</th><th>kW</th><th>${t('250 km/h 이상', 'Above 250')}</th><th>MJ</th></tr></thead><tbody>
<tr><td>${t('이 모델 평균 오차', 'This model, mean error')}</td><td>${h.model.kg}</td><td>${h.model.kW}</td><td>${h.model.above250} pt</td><td>${h.model.MJ}</td></tr>
<tr><td>${t('직전 BoP 그대로 쓸 때', 'Previous BoP unchanged')}</td><td>${h.priorOnly.kg}</td><td>${h.priorOnly.kW}</td><td>${h.priorOnly.above250} pt</td><td>${h.priorOnly.MJ}</td></tr></tbody></table></div>
${D.carryTest && !o.virtual ? (() => { const G = D.carryTest, f = x => x.mae.toFixed(1) + ' ± ' + x.se.toFixed(1), w = x => x.winner === 'carry' ? '✓ ' + t('이월값 사용', 'carry used') : '✗ ' + t('모델 유지', 'model kept');
  return `<p>${t('같은 사양의 마지막 공개값을 그대로 쓰는 방법(이월)과 같은 48건에서 비교했습니다 (대회별 1표, 차이 > 1 SE면 채택)', 'Compared with carrying the last published setting of the same spec, on the same 48 cases (one vote per event; adopted when the gain beats 1 paired SE)')}.</p>
<div class="bop-wrap"><table class="bop-table"><thead><tr><th></th><th>kg</th><th>${t('최고출력 kW', 'Peak kW')}</th><th>MJ</th></tr></thead><tbody>
<tr><td>${t('이 모델', 'This model')}</td><td>${f(G.kg.site)}</td><td>${f(G.peakKW.site)}</td><td>${f(G.MJ.site)}</td></tr>
<tr><td>${t('이월', 'Carry-forward')}</td><td>${f(G.kg.carry)}</td><td>${f(G.peakKW.carry)}</td><td>${f(G.MJ.carry)}</td></tr>
<tr><td>${t('이월 이득 ± SE', 'Carry gain ± SE')}</td><td>${G.kg.carryGain.toFixed(2)} ± ${G.kg.pairedSe.toFixed(2)} · ${w(G.kg)}</td><td>${G.peakKW.carryGain.toFixed(2)} ± ${G.peakKW.pairedSe.toFixed(2)} · ${w(G.peakKW)}</td><td>${G.MJ.carryGain.toFixed(2)} ± ${G.MJ.pairedSe.toFixed(2)} · ✗ ${t('동률로 보고 모델 유지', 'treated as a tie, model kept')}</td></tr></tbody></table></div>
<p class="fine">${t('에너지는 이월이 0.002 MJ 차로 겨우 통과했고 다른 비교(22건: 0.90 ± 1.14 MJ)에서는 재현되지 않아 동률로 봅니다. 이월은 2026 사양이 2025 바레인과 같고 2026 재인증이 없는 차에만 씁니다: 64건 중 8건(애스턴마틴 발키리). 나머지 56건은 새 사양이라 모델값입니다.', 'Energy passed by only 0.002 MJ and did not repeat on the other overlap (22 cases: 0.90 ± 1.14 MJ), so it is treated as a tie. Carry applies only where the 2026 spec equals Bahrain 2025 and the car was not recertified for 2026: 8 of 64 rows (Aston Martin Valkyrie). The other 56 are new specs and keep the model value.')}</p>`; })() : ''}
<p class="fine">${t('무게·출력은 타이밍 학습이 오차를 줄였고, 250 km/h 이상 출력과 스틴트 에너지는 직전 값과 비슷한 수준입니다(최고속·스틴트 길이 신호가 약함). 2026은 공개 값이 없어 대회마다 직전 추정치와 2025 같은 서킷 BoP를 반반 섞어 출발점으로 쓰므로 뒤 대회일수록 오차가 쌓일 수 있습니다. 규정 반영: LMH·LMDh 최소 무게 1030 kg(기술규정 4.1), 공개 표의 최대 출력 상한 520 kW, LMH MGU-K 200 kW 상한(LMH 5.3.2), 출력 경계 250 km/h(2025~). LMH·LMDh를 따로 학습한 모델도 시험했지만 나아지지 않아 공통 모델을 씁니다.', 'Timing data reduced the weight and power error; power above 250 km/h and stint energy stay close to the previous values (top-speed and stint signals are weak). With no published 2026 values, each event starts from the previous estimate mixed half-and-half with the 2025 BoP at the same track, so errors can build up later in the season. Rules used: LMH and LMDh minimum weight 1030 kg (Technical Regulations 4.1), 520 kW maximum seen in every published table, LMH MGU-K limit 200 kW (LMH 5.3.2), power threshold 250 km/h (from 2025). A separate LMH/LMDh model was tested and was not better, so one class model is used.')}</p>
<p class="fine">${t('출처: 알카멜 FIA WEC 공식 타이밍(Analysis CSV), FIA WEC 2024~2025 하이퍼카 BoP 결정문, IMSA 기술 회보. 생성일', 'Sources: Al Kamel FIA WEC official timing (Analysis CSV), FIA WEC 2024–2025 Hypercar BoP decisions, IMSA technical bulletins. Built')} ${esc(D.generated)}.</p></section>`}
<script>(function(){var rows=${JSON.stringify(csv).replace(/</g, '\\u003c')},b=document.getElementById('${ip}bop-csv');if(b)b.addEventListener('click',function(){var cell=function(x){var v=x==null?'':String(x);return /[",\\n]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v;};var blob=new Blob(['\\ufeff'+rows.map(function(r){return r.map(cell).join(',')}).join('\\r\\n')],{type:'text/csv;charset=utf-8'});var l=document.createElement('a');l.href=URL.createObjectURL(blob);l.download='kongboda-bop-hypercar-${ev.event.toLowerCase()}-${o.virtual ? 'virtual' : year}.csv';document.body.append(l);l.click();setTimeout(function(){URL.revokeObjectURL(l.href);l.remove()},1000);});})();</script>
<script>(function(){var a=${k.a},b=${k.b},lap=${lap0},c=${JSON.stringify(calc)};var s=document.getElementById('${ip}bop-car'),g=document.getElementById('${ip}bop-dkg'),w=document.getElementById('${ip}bop-dkw'),o=document.getElementById('${ip}bop-out');function f(){var x=c[s.value];if(!x)return;var m=+g.value||0,p=+w.value||0,d=x.length>2?x[2]*m+x[3]*m*m+x[4]*p+x[5]*p*p:lap*(a*m/x[0]+b*p/x[1]);o.textContent=(d>=0?'+':'')+d.toFixed(2)+' s';}[s,g,w].forEach(function(e){e.addEventListener('input',f)});f();})();</script>`;
}

// WEC LMGT3 (owner 2026-11-16): same picker, same table layout; data worker/lapsim/bop-lmgt3-data.js (scripts/sim/gt3-bop-estimate.mjs)
function lmgt3Page(o) {
  const {G, N, label, ev, proj, chips, t} = o, cars = Object.entries(ev.cars).sort((a, b) => a[0].localeCompare(b[0]));
  const pct = x => x == null ? '–' : (x > 0 ? '+' : '') + x.toFixed(2) + '%', h = o.hold || G.holdout2025, k = G.coefficients, sd = (c, f) => c.official ? '' : ` <span class="bop-sd">±${c.sd[f]}</span>`;
  const H = [t('차량', 'Car'), t('최소 무게 kg (석세스 밸러스트 제외)', 'Min weight kg (no success ballast)'), t('출력 커브', 'Power curve'), t('파워 게인 (200 km/h 이상)', 'Power gain (above 200 km/h)'), t('스틴트 에너지 MJ', 'Stint energy MJ'), t('페이스 (필드 중앙값 대비)', 'Pace vs field median'), t('최고속 (필드 대비)', 'Top speed vs field')];
  const rows = cars.map(([m, c]) => `<tr><td>${esc(G.names[m] || m)}${c.official || c.learned ? '' : ` <span class="bop-sd">${t('이번 시즌 학습 없음', 'not learned this season')}</span>`}</td><td data-l="${H[1]}"><span>${c.kg}${sd(c, 'kg')}</span></td><td data-l="${H[2]}"><span>P${c.curve}${sd(c, 'curve')}</span></td><td data-l="${H[3]}"><span>${c.gain > 0 ? '+' : ''}${c.gain}%${sd(c, 'gain')}</span></td><td data-l="${H[4]}">${c.MJ}</td><td data-l="${H[5]}">${pct(c.evidence?.pacePct)}</td><td data-l="${H[6]}">${pct(c.evidence?.speedPct)}</td></tr>`).join('');
  const title = o.title ?? ev.official ? t('공식 BoP (공개 결정문)', 'Official BoP (published decision)') : proj ? (ev.measured ? t('2027 추정 BoP (경기 후 재학습)', '2027 estimated BoP (refit after the race)') : t('2027 BoP 전망', '2027 BoP projection')) : t('2026 추정 BoP', '2026 estimated BoP');
  return `<section class="hero"><h1>${esc(label)} LMGT3 ${t('BoP 시뮬레이터', 'BoP simulator')}</h1>
<p class="lead">${o.lead ?? label === 'ELMS' ? t('ELMS는 2026 이몰라까지 LMGT3 BoP 표를 공개했고, 스파부터는 표 없이 결정문만 올립니다. 공개된 대회는 공식 값을 그대로 보여 주고, 표가 없는 대회만 2024~2026 공개 표와 알카멜 ELMS LMGT3 랩으로 학습해 추정합니다. LMP2는 한 가지 스펙 차, LMP3는 BoP가 없어 다루지 않습니다.', 'ELMS published its LMGT3 BoP tables up to Imola 2026; from Spa on only the decision is posted, without the table. Published events show the official values; only the events without a table are estimated, learned from the 2024–2026 published tables and the Al Kamel ELMS LMGT3 laps. LMP2 is one spec car and LMP3 has no BoP, so neither is covered.') : t('2026년부터 LMGT3 BoP 표도 공개되지 않습니다. 2024~2025 공개 표와 2024~2026 알카멜 LMGT3 모든 랩으로 차가 BoP에 어떻게 반응하는지 학습해 대회별 값을 거꾸로 추정했습니다. 공식 값이 아닙니다.', 'From 2026 the LMGT3 BoP tables are not published either. We learned how the cars respond to BoP from the published 2024–2025 tables and every Al Kamel LMGT3 lap of 2024–2026, then worked each event backwards. Estimates, not official values.')}</p></section>
<section class="panel" aria-label="${t('대회 선택', 'Choose an event')}">${chips}</section>
<section class="panel"><h2>${o.name ?? t(...N[ev.event])} · ${title}</h2>${ev.official && ev.url ? `<p class="fine"><a href="${esc(ev.url)}">${esc(ev.doc)}</a></p>` : ''}
<div class="bop-wrap"><table class="bop-table bop-cards"><thead><tr>${H.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${rows}</tbody></table></div>
<p class="fine">${o.note ?? t('출력 커브(P1, P2 …)는 차마다 따로 정한 출력 표의 번호라 차끼리 비교하지 않고, 같은 차 안의 변화만 학습했습니다(번호가 클수록 출력 제한이 큼). ± 는 1시그마. 스틴트 에너지는 랩 기록으로 알 수 없어 직전 값을 씁니다. 르망은 ACO 표(다른 무게 기준)라 따로 추정합니다.', 'Power curve (P1, P2 …) is a number in each car\'s own power table, so only changes within one car are learned (higher number = more restricted). ± is one sigma. Stint energy cannot be read from laps: the previous value is kept. Le Mans uses the ACO table (another weight basis) and is estimated on its own.')}</p></section>
${o.acc ?? `<section class="panel"><h2>${t('얼마나 맞나', 'How accurate is it')}</h2>
<p>${t('2025 대회를 하나씩 숨기고 같은 방법으로 추정해 공개 표와 비교', 'Each 2025 event hidden, estimated the same way and compared with the published table')} (${esc(label)}) (${h.cases} ${t('건', 'cases')}).</p>
<div class="bop-wrap"><table class="bop-table"><thead><tr><th></th><th>kg</th><th>${t('커브 단계', 'Curve steps')}</th><th>${t('게인 %p', 'Gain pts')}</th></tr></thead><tbody>
<tr><td>${t('이 모델 평균 오차', 'This model, mean error')}</td><td>${h.model.kg}</td><td>${h.model.curve}</td><td>${h.model.gain}</td></tr>
<tr><td>${t('직전 BoP 그대로 쓸 때', 'Previous BoP unchanged')}</td><td>${h.priorOnly.kg}</td><td>${h.priorOnly.curve}</td><td>${h.priorOnly.gain}</td></tr></tbody></table></div>
<p class="fine">${t('학습한 반응: 무게 1% → 랩 +', 'Learned response: 1 % weight → lap +')}${k.a}% · ${t('출력 커브 1단계 → 랩 ', 'one power-curve step → lap ')}${k.b > 0 ? '+' : ''}${k.b}% · ${t('파워 게인 1%p → 랩 ', '1 pt power gain → lap ')}${k.c}% (${k.n} ${t('개 관측, 모델·시즌별 고정효과 제거). 학습 이득이 작은 편입니다: LMGT3 랩에는 브론즈 드라이버, 트래픽, 석세스 밸러스트가 섞여 있습니다.', 'observations, fixed effects per model and season). The gain from learning is small: LMGT3 laps mix Bronze drivers, traffic and success ballast.')}</p>
<p class="fine">${label === 'ELMS' ? t('출처: 알카멜 ELMS 공식 타이밍, ELMS 위원회 LMGT3 BoP 결정문', 'Sources: Al Kamel ELMS official timing, ELMS Committee LMGT3 BoP decisions') : t('출처: 알카멜 FIA WEC 공식 타이밍, FIA WEC 2024~2025 LMGT3 BoP 결정문', 'Sources: Al Kamel FIA WEC official timing, FIA WEC 2024–2025 LMGT3 BoP decisions')} (${Object.values(G.sources).map(x => `<a href="${esc(x.url)}">${esc(x.doc.split(' ')[0])}</a>`).join(', ')}). ${t('생성일', 'Built')} ${esc(G.generated)}.</p></section>`}`;
}

// IMSA (owner 2026-11-16): every event's BoP is published, so the real tab shows the official table
function imsaPage(o) {
  const {cid, ev, chips, t} = o, rows = Object.entries(ev?.[cid] || {}).sort((a, b) => a[0].localeCompare(b[0]));
  const pctPower = rows.some(([, v]) => v.pHigh != null), f = v => v == null ? '–' : v;
  const H = [t('차량', 'Car'), t('최소 무게 kg', 'Min weight kg'), ...(pctPower ? [t('출력 % (V1 이하)', 'Power % (≤ V1)'), t('출력 % (V2 이상)', 'Power % (≥ V2)'), 'V1/V2 km/h'] : rows.some(([, v]) => v.kW) ? [t('최대 출력 kW', 'Max power kW'), t('V2 이상 변화 %', 'Change above V2 %')] : []),
    ...(cid === 'gtd' && pctPower ? [t('리어윙 각 (최소/최대)', 'Rear wing (min/max)')] : []), ...(rows.some(([, v]) => v.MJ) ? [t('스틴트 에너지 MJ', 'Stint energy MJ')] : [])];
  const body = rows.map(([m, v]) => `<tr><td>${esc(m)}</td><td data-l="${H[1]}">${v.kg}</td>${pctPower ? `<td data-l="${H[2]}">${f(v.pLow)}</td><td data-l="${H[3]}">${f(v.pHigh)}</td><td data-l="${H[4]}">${f(v.v1)}/${f(v.v2)}</td>` : v.kW ? `<td data-l="${H[2]}">${v.kW}</td><td data-l="${H[3]}">${v.gainPct ?? '–'}</td>` : ''}${cid === 'gtd' && pctPower ? `<td data-l="${H[5]}">${v.wingMin != null ? `${v.wingMin}° / ${v.wingMax}°` : v.wing != null ? `${v.wing}°` : '–'}</td>` : ''}${v.MJ ? `<td data-l="${H.at(-1)}">${v.MJ}</td>` : ''}</tr>`).join('');
  return `<section class="hero"><h1>IMSA ${cid === 'gtp' ? 'GTP' : 'GTD PRO · GTD'} ${t('BoP', 'BoP')}</h1><p class="lead">${o.lead ?? t('IMSA는 대회마다 BoP를 기술 회보로 공개합니다. 공식 표를 그대로 보여 줍니다(추정 아님). 가상 BoP 탭에서는 이 표들로 학습해 아무 서킷의 BoP를 예상합니다.', 'IMSA publishes every event BoP as a technical bulletin. This is the official table, not an estimate. The Virtual BoP tab learns from these tables to predict the BoP at any circuit.')}</p></section>
<section class="panel" aria-label="${t('대회 선택', 'Choose an event')}">${chips}</section>
<section class="panel"><h2>${o.name} · ${o.title ?? t('공식 BoP', 'Official BoP')}</h2>${(ev?.docs || []).map(u => `<p class="fine"><a href="${esc(u)}">${esc(u.split('/').pop())}</a></p>`).join('')}
<div class="bop-wrap"><table class="bop-table bop-cards"><thead><tr>${H.map(x => `<th>${x}</th>`).join('')}</tr></thead><tbody>${body}</tbody></table></div>
<p class="fine">${o.note ?? t('2024 GTD 표는 리스트릭터·부스트 방식이라 무게만 옮겼습니다. 출력 %는 각 차가 신고한 최대 출력 곡선 대비 비율(V1과 V2 사이는 선형 보간). 회보 PDF의 표를 읽어 옮겼으며, 읽지 못한 행은 빠져 있을 수 있습니다.', '2024 GTD tables use restrictors and boost, so only the weight is copied. Power % is of each car\'s declared maximum power curve (linear between V1 and V2). Rows were read from the bulletin PDFs; a row the reader could not tie to a car may be missing.')}</p></section>${o.acc ?? ''}`;
}

// Virtual BoP (owner 2026-11-16): "if a race were held here, what BoP would each car get?" for every circuit (scripts/sim/bop-virtual.mjs)
const VCLASS = {'wec-hypercar': ['FIA WEC 하이퍼카', 'FIA WEC Hypercar'], 'wec-lmgt3': ['FIA WEC LMGT3', 'FIA WEC LMGT3'], 'elms-lmgt3': ['ELMS LMGT3', 'ELMS LMGT3'], 'imsa-gtp': ['IMSA GTP', 'IMSA GTP'], 'imsa-gtd': ['IMSA GTD PRO · GTD', 'IMSA GTD PRO · GTD']};
const VFIELD = {kg: ['최소 무게 kg', 'Min weight kg'], kW: ['최대 출력 kW', 'Max power kW'], MJ: ['스틴트 에너지 MJ', 'Stint energy MJ'], gain: ['파워 게인 %', 'Power gain %'], pLow: ['출력 % (V1 이하)', 'Power % (≤ V1)'], pHigh: ['출력 % (V2 이상)', 'Power % (≥ V2)']};
function virtualPage(params, t, en) {
  // same picker style, same table and sections as the real tab (owner 2026-11-16); Series → Class → Circuit
  const ser = {wec: ['wec-hypercar', 'wec-lmgt3'], elms: ['elms-lmgt3'], imsa: ['imsa-gtp', 'imsa-gtd']}, sname = {wec: 'FIA WEC', elms: 'ELMS', imsa: 'IMSA'};
  const cname = {'wec-hypercar': ['하이퍼카', 'Hypercar'], 'wec-lmgt3': ['LMGT3', 'LMGT3'], 'elms-lmgt3': ['LMGT3', 'LMGT3'], 'imsa-gtp': ['GTP', 'GTP'], 'imsa-gtd': ['GTD PRO · GTD', 'GTD PRO · GTD']};
  const all = Object.values(ser).flat().filter(k => V.classes[k]), key = all.includes(params.sc) ? params.sc : all.find(k => k === params.class || k === params.series + '-' + params.class) || all[0], C = V.classes[key];
  const ids = trackOrder(Object.fromEntries(Object.keys(C.values.kg || {}).map(k => [k, lapsimAllTracks[k]]))), id = ids.includes(params.track) ? params.track : (ids.includes('monza') ? 'monza' : ids[0]);
  const sel = (name, label, items) => `<label>${label}<select name="${name}" data-bop-pick>${items.map(([v, txt, on]) => `<option value="${esc(v)}"${on ? ' selected' : ''}>${txt}</option>`).join('')}</select></label>`;
  const chips = `<form class="bop-calc bop-pick" method="get" action="/bop"><input type="hidden" name="mode" value="virtual">${sel('sc', t('시리즈 · 클래스', 'Series · class'), all.map(k => [k, esc(sname[k.split('-')[0]] + ' ') + t(...cname[k]), k === key]))}
${sel('track', t('서킷', 'Circuit'), ids.map(k => [k, esc(trackLabel(k, lapsimAllTracks[k])) + (C.realTracks.includes(k) ? ' ✓' : ''), k === id]))}<noscript><button class="pill">${t('보기', 'Show')}</button></noscript></form>
<script>(function(){var f=document.currentScript.previousElementSibling,o=['sc','track'];f.addEventListener('change',function(e){var i=o.indexOf(e.target.name);o.slice(i+1).forEach(function(n){var s=f.elements[n];if(s)s.disabled=true;});f.submit();});})();</script>`;
  const v = (f, c) => C.values[f]?.[id]?.[c], H = C.holdout, cars = C.cars.filter(c => v(C.fields[0], c) != null);
  const name = esc(trackLabel(id, lapsimAllTracks[id])), title = t('가상 BoP (이 서킷에서 경기가 열린다면)', 'Virtual BoP (if a race were held here)');
  const lead = t('이 서킷에서 경기가 열린다면 각 차가 받을 BoP를 예상합니다. 이 클래스의 실제 BoP(공개 표와, 공개하지 않는 대회는 추정치)를 학습해, 차마다 평소 수준에 서킷 성격(이 클래스 차의 시뮬레이션 평균속도·최고속도)에 따른 변화를 더합니다. 실제 경기·BoP가 쌓일 때마다 매일 다시 학습합니다.', 'The BoP each car would get if this class raced here. Learned from the class\'s real BoP (published tables, and estimates where they are not published): each car\'s usual level plus how it moves with the circuit\'s character (the class car\'s simulated mean and top speed). Relearned every day as real races and BoP come in.');
  const real = C.realTracks.includes(id) ? ' ' + t('✓ 이 클래스가 실제로 경기한 서킷입니다(공개값·추정치는 대회별 BoP 탭).', '✓ This class has raced here (see Event BoP for published values and estimates).') : '';
  const note = t('± 는 서킷을 숨기고 예측했을 때의 평균 오차입니다. 페이스·최고속·스틴트처럼 실제 랩에서 읽는 값은 가상 대회에 없어 비워 둡니다.', '± is the mean error when the circuit is hidden and predicted. Values read from real laps (pace, top speed, stints) do not exist for a virtual race and stay empty.') + real;
  const accRows = () => [[t('이 모델 평균 오차', 'This model, mean error'), 'model'], [t('차 평균만 쓸 때', 'Car mean only'), 'carMeanOnly']];
  const acc = `<section class="panel"><h2>${t('얼마나 맞나', 'How accurate is it')}</h2><p>${t('서킷 하나씩 숨기고 나머지로 학습해 그 서킷의 실제 BoP와 비교한 평균 오차', 'Mean error when each circuit is hidden and predicted from the others')} (${esc(H[C.fields[0]].reportedOn)}, ${C.events} ${t('개 대회로 학습', 'events learned')}).</p>
<div class="bop-wrap"><table class="bop-table"><thead><tr><th></th>${C.fields.map(f => `<th>${t(...VFIELD[f])}</th>`).join('')}</tr></thead><tbody>${accRows().map(([l, k]) => `<tr><td>${l}</td>${C.fields.map(f => `<td>${H[f][k] ?? '–'}</td>`).join('')}</tr>`).join('')}</tbody></table></div>
<p class="fine">${t('서킷 성격의 효과는 작습니다: 대부분의 값은 그 차의 평소 BoP 수준이 설명합니다. 검증에서 도움이 안 된 값은 차 평균만 씁니다.', 'The circuit effect is small: a car\'s usual BoP level explains most of each value. Where it did not help on held-out circuits, that value uses the car mean only.')} ${t('출처: FIA WEC·ELMS·IMSA 공개 BoP, 이 사이트의 WEC 2026 추정. 생성일', 'Sources: FIA WEC, ELMS and IMSA published BoP, this site\'s WEC 2026 estimates. Generated')} ${esc(V.generated)}.</p></section>`;
  const sd = f => H[f]?.model ?? '–', base = {chips, t, name, title, lead, note, acc, virtual: true, ip: 'v-'};
  if (key === 'wec-hypercar') { const last = D.events.at(-1).cars;
    const ev = {event: id.toUpperCase(), cars: Object.fromEntries(cars.map(c => [c, {cls: last[c]?.cls || 'lmh', spec: last[c]?.spec, learned: true, kg: v('kg', c), kW: v('kW', c), MJ: v('MJ', c), above250: last[c]?.above250 ?? 0, sd: {kg: sd('kg'), kW: sd('kW'), above250: '–'}, evidence: {}}]))};
    return hyperPage({...base, ev, S: {name: ['FIA WEC', 'FIA WEC']}, C: {name: ['하이퍼카', 'Hypercar']}, year: 'virtual', proj: false, lap: lapOf(id), track: id}); }
  if (key.endsWith('lmgt3')) { const GG = key === 'elms-lmgt3' ? E : G;
    const ev = {event: id.toUpperCase(), cars: Object.fromEntries(cars.map(c => [c, {learned: true, kg: v('kg', c), curve: C.curve?.[c] ?? '–', gain: v('gain', c), MJ: v('MJ', c), sd: {kg: sd('kg'), curve: '–', gain: sd('gain')}, evidence: {}}]))};
    return lmgt3Page({...base, G: GG, N: NAMES, label: key === 'elms-lmgt3' ? 'ELMS' : 'FIA WEC', ev, proj: false, en}); }
  const cid = key === 'imsa-gtp' ? 'gtp' : 'gtd', lastT = Object.assign({}, ...I.events.filter(e => e.year === Math.max(...I.events.map(x => x.year))).map(e => e[cid]));
  const ev = {[cid]: Object.fromEntries(cars.map(c => [c, {kg: v('kg', c), pLow: v('pLow', c), pHigh: v('pHigh', c), v1: lastT[c]?.v1, v2: lastT[c]?.v2, MJ: v('MJ', c), ...(cid === 'gtd' && lastT[c]?.wingMin != null ? {wingMin: lastT[c].wingMin, wingMax: lastT[c].wingMax} : {})}]))};
  return imsaPage({...base, cid, ev});
}
// virtual base lap for the BoP calculator: a raced WEC track keeps its real typical lap; elsewhere ~18.5 s per km (WEC Hypercar average)
function lapOf(id) { const known = Object.entries(WEC_TRACK_EVENT).find(([, t]) => t === id); if (known && LAP[known[0]]) return LAP[known[0]]; const L = lapsimAllTracks[id]?.kappa?.length * lapsimAllTracks[id]?.ds; return Math.round((L || 5000) / 1000 * 18.5); }
