import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import worker from '../worker/index.js';
import {championships} from '../worker/website.js';
const get=(path,method='GET')=>worker.fetch(new Request('https://test'+path,{method}),{});
test('Vercel routes /display before the wildcard that consumes its path query',()=>{
 const {rewrites}=JSON.parse(readFileSync(new URL('../vercel.json',import.meta.url)));
 const first=rewrites.find(route=>['/display','/:path*'].includes(route.source));
 assert.deepEqual(first,{source:'/display',destination:'/api/index?__path=display'});
});
test('display links retain the requested local page and language in a new tab',async()=>{
 for(const path of ['/garage','/grand-prix','/strategy','/ai','/privacy','/story','/racing','/setup','/simulation','/bop','/championships/f1']){
  const req=new Request('https://test/display?mode=pc&path='+encodeURIComponent(path),{headers:{cookie:'kongboda_lang=en'}});
  const html=await (await worker.fetch(req,{})).text();
  assert.ok(html.includes('src="'+path+'?view=pc"'),path);
  assert.match(html,/<html lang="en">/);
  assert.match(html,/title="PC view"/);
 }
 for(const path of ['//example.invalid','/api/unknown','/garage?view=pc','/missing']){
  const html=await (await get('/display?path='+encodeURIComponent(path))).text();
  assert.match(html,/src="\/\?view=mobile" title="모바일 화면"/);
 }
});
test('only translated pages load the translation client',async()=>{
 const korean=await (await get('/')).text();
 const english=await (await worker.fetch(new Request('https://test/',{headers:{cookie:'kongboda_lang=en'}}),{})).text();
 assert.ok(!korean.includes('/assets/i18n.js'));
 assert.ok(english.includes('/assets/i18n.js'));
});
test('lap analysis loads separately from the shared page script',async()=>{
 const shell=await (await get('/assets/ui-motion.js')).text();
 assert.doesNotMatch(shell,/function lapReview\(/);
 const path=shell.match(/\/assets\/lap-review\.js\?v=[a-z0-9]+/)[0];
 const r=await get(path);
 assert.equal(r.status,200);
 assert.match(await r.text(),/export default function lapReview/);
});
test('each registered championship card reaches its working page and unknown routes stay 404',async()=>{
 const home=await (await get('/')).text();
 assert.match(home,/라이브타이밍은/);assert.match(home,/당신은 화면 속 휠투휠에 집중하세요/);
 for(const c of championships){
  const url='/championships/'+c.slug;
  if(c.group!=='reference')assert.ok(home.includes('href="'+url+'"'));
  const r=await get(url);assert.equal(r.status,200);
  const html=await r.text();assert.ok(html.includes(c.name));
  assert.ok(html.includes((c.mode.startsWith('gtwc-')?'data-race-calendar':'data-championship')+'="'+c.mode+'"'));
  const renderedHome=home.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/g,'');
  assert.ok(!renderedHome.includes('src="'+c.logo+'"'),'championship cards use plain names rather than third-party marks');
  const logo=await get(c.logo);assert.equal(logo.status,200);
  assert.match(logo.headers.get('content-type'),/^image\//);
  assert.match(await logo.text(),/<text\b/,'legacy image URLs remain compatible as plain text labels');
 }
 assert.doesNotMatch(await (await get('/championships/f1')).text(),/href="\/live"/);
 assert.match(await (await get('/championships/wec')).text(),/href="\/guide"/);
 assert.equal((await get('/championships/unlisted')).status,404);
 assert.equal((await get('/championships/f1','POST')).status,404);
});
test('home introduction and local logo/script work without changing data authentication',async()=>{
 const aboutRedirect=await get('/about');assert.equal(aboutRedirect.status,301);assert.equal(aboutRedirect.headers.get('location'),'https://test/');
 const about=await (await get('/')).text();
 assert.match(about,/라이브타이밍은/);assert.match(about,/당신은 화면 속 휠투휠에 집중하세요/);
 const guide=await (await get('/guide')).text();
 assert.match(guide,/https:\/\/chatgpt.com\/plugins/);
 assert.match(guide,/이렇게 알려 드립니다/);assert.match(guide,/레이스 중에는 짧게/);assert.match(guide,/경기가 끝나면 자세히/);
 assert.doesNotMatch(guide,/kongboda-motorsports\.vercel\.app\/mcp/);assert.match(guide,/커스텀 커넥터 추가/);assert.match(guide,/사용자 지정 MCP 서버 추가/);
 assert.ok(!about.includes('01 / INSTALL'));assert.ok(guide.includes('<ol class="guide-steps">'));assert.ok(!guide.includes('HOW TO USE'));assert.ok(!guide.includes('01 / INSTALL'));
 assert.match(about,/Kongboda Motorsports/);
 const svg=await get('/assets/brand-mark.svg');assert.match(svg.headers.get('content-type'),/image\/svg/);const svgText=await svg.text();assert.match(svgText,/<svg[^>]*viewBox="/);assert.match(svgText,/#00d2be/);
 const light=await get('/assets/brand-mark-light.svg');assert.match(await light.text(),/#d40000/);
 const tab=await (await get('/assets/brand-icon.svg')).text();assert.match(tab,/prefers-color-scheme:dark/);
 const icon=await get('/assets/brand-icon.png');assert.equal(icon.status,200);assert.equal(icon.headers.get('content-type'),'image/png');assert.equal((await icon.arrayBuffer()).byteLength,283770);
 const script=await get('/assets/website.js');assert.match(script.headers.get('content-type'),/javascript/);new Function(await script.text());
 const head=await get('/','HEAD');assert.equal(head.status,200);assert.equal(await head.text(),'');
 const r=await worker.fetch(new Request('https://test/mcp',{method:'POST',body:JSON.stringify({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'wec_list_archive',arguments:{}}})}),{});
 assert.equal(r.status,200);const challenge=await r.json();assert.equal(challenge.result.isError,true);assert.ok(challenge.result._meta['mcp/www_authenticate']);
});
