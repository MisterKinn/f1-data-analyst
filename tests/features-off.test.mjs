import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../worker/index.js';
import {FEATURES} from '../worker/features.js';

// Production runs with live timing and the full site switched off (worker/features.js).
// The code stays; these checks make sure it is hidden and unusable while off.
const page=async path=>{const r=await worker.fetch(new Request('https://kongboda.test'+path,{headers:{'accept-language':'ko'}}),{});return {status:r.status,html:await r.text()};};
const rpc=(method,params)=>new Request('https://kongboda.test/mcp',{method:'POST',headers:{'content-type':'application/json',accept:'application/json, text/event-stream','oai-authenticated-user-id':'u1','oai-authenticated-user-email':'a@example.invalid'},body:JSON.stringify({jsonrpc:'2.0',id:1,method,params})});

test('production home introduces the simulators before the example and keeps calendars on Racing',async()=>{
 const saved={...FEATURES};Object.assign(FEATURES,{liveTiming:false,fullSite:false});
 try{
  const home=await page('/');
  assert.match(home.html,/\/assets\/website-compact\.js\?v=/);
  assert.match(home.html,/\/assets\/language-ko\.js\?v=/);
  assert.doesNotMatch(home.html,/\/assets\/race-features\.js/);
  assert.match((await page('/racing')).html,/data-race-calendar="week"/);
  const main=home.html.match(/<main[\s\S]*?<\/main>/)[0];
  assert.doesNotMatch(main,/id="championships"|connect-section|id="ci"/);
  assert.match(main,/실제 경기 기록[\s\S]*예시 대결 · 모델 예측[\s\S]*몬자 · F1 2027[\s\S]*class="grid-duel"/);
  assert.match(main,/href="\/story"/);
  assert.match(main,/href="#how-it-works"/);
  assert.match(main,/알고 보면,[\s\S]*?href="\/simulation\?track=monza&car=2027&vs=2026#compare">직접 비교하기[\s\S]*?id="what-if"[\s\S]*?class="grid-takeaway"[\s\S]*?class="grid-duel"/);
  assert.equal((main.match(/data-pair="/g)||[]).length,4);
  assert.match(main,/스파[\s\S]*모나코[\s\S]*르망/);
  assert.match(main,/어떤 장면이 궁금하세요[\s\S]*리어 윙[\s\S]*기록을 읽을 때/);
  const methods=main.match(/<section id="how-it-works"[\s\S]*?<\/section>/)[0];
  for(const detail of ['‘꽁’과 ‘보다’','ChatGPT·Claude','실제 예선 랩','FIA 공식 문서','WEC 하이퍼카','추정값으로 표시','윙·차고·스프링'])assert.ok(methods.includes(detail),detail);
  const english=await worker.fetch(new Request('https://kongboda.test/',{headers:{cookie:'kongboda_lang=en'}}),{});
  assert.match(await english.text(),/What does Kongboda mean\?[\s\S]*ChatGPT or Claude[\s\S]*Al Kamel/);
  assert.match(main,/href="\/garage"/);
  assert.match(main,/id="what-if"/);
  const nav=home.html.match(/<nav id="navigation"[\s\S]*?<\/nav>/)[0];
  assert.deepEqual([...nav.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),['/','/simulation','/strategy','/setup','/bop','/racing','/ai']);
  assert.equal((await page('/about')).status,301);
  assert.equal((await page('/guide')).status,404);
  for(const slug of ['f1','wec'])assert.doesNotMatch((await page('/championships/'+slug)).html,/href="\/guide"|연결 방법 보기/);
  assert.equal((await page('/status')).status,404);
  const live=await worker.fetch(new Request('https://kongboda.test/api/live/wec/connect/start',{method:'POST'}),{});
  assert.notEqual(live.status,200);
  const tools=(await (await worker.fetch(rpc('tools/list'),{})).json()).result.tools.map(t=>t.name);
  for(const name of ['kongboda_live_briefing','f1_live_snapshot','f1_live_diagnostics','wec_live_status','wec_live_discover','kongboda_collector_setup'])assert.ok(!tools.includes(name),name);
  assert.ok(tools.includes('fia_list_documents'));
  const call=await (await worker.fetch(rpc('tools/call',{name:'kongboda_live_briefing',arguments:{}}),{})).json();
  assert.ok(call.error||call.result?.isError);
 }finally{Object.assign(FEATURES,saved);}
});
