import{test}from'node:test';
import assert from'node:assert/strict';
import{publicJsonRequest}from'../worker/public-request.js';
test('public reads keep HTTP errors available to caller and parse the body',async t=>{
 t.mock.method(globalThis,'fetch',async()=>new Response(JSON.stringify({error:'unavailable'}),{status:503}));
 const {response,data}=await publicJsonRequest('/api/example');assert.equal(response.status,503);assert.equal(data.error,'unavailable');
});
test('deadline covers a body stalled after headers, and is distinct from selection cancellation',async t=>{
 t.mock.method(globalThis,'fetch',async(_,{signal})=>({json:()=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(signal.reason),{once:true}))}));
 await assert.rejects(publicJsonRequest('/slow-body',{timeoutMs:10}),{name:'TimeoutError'});
 const controller=new AbortController();const pending=publicJsonRequest('/cancel',{signal:controller.signal});await Promise.resolve();controller.abort();await assert.rejects(pending,{name:'AbortError'});
});
test('body readers that return generic AbortError still expose the deadline to retry UI',async t=>{
 t.mock.method(globalThis,'fetch',async(_,{signal})=>({json:()=>new Promise((_,reject)=>signal.addEventListener('abort',()=>reject(new DOMException('Aborted','AbortError')),{once:true}))}));
 await assert.rejects(publicJsonRequest('/timeout',{timeoutMs:10}),{name:'TimeoutError'});
 const controller=new AbortController();
 const pending=publicJsonRequest('/superseded',{signal:controller.signal});
 await Promise.resolve();
 controller.abort();
 await assert.rejects(pending,{name:'AbortError'});
});
test('a body that resolves after cancellation cannot overwrite a newer selection',async t=>{
 const controller=new AbortController();
 t.mock.method(globalThis,'fetch',async()=>({json:async()=>{
  controller.abort();
  return {old:true};
 }}));
 await assert.rejects(publicJsonRequest('/old',{signal:controller.signal}),{name:'AbortError'});
});
test('a successful read removes its cancellation subscription',async t=>{
 const controller=new AbortController();const remove=t.mock.method(controller.signal,'removeEventListener');
 t.mock.method(globalThis,'fetch',async()=>Response.json({ok:true}));
 await publicJsonRequest('/ok',{signal:controller.signal});assert.equal(remove.mock.callCount(),1);
});

test('returning to standings keeps the in-flight selection; changing category still cancels it',async()=>{
 const {websiteRoute}=await import('../worker/website.js');
 const script=await websiteRoute(new Request('https://preview.invalid/assets/website-compact.js')).text();
 const events={},signals=[],nodes={
  '[data-championship]':{},'#championship':{value:'f1'},'#standing-category':{value:'drivers',replaceChildren(){}},
  '#standings':{setAttribute(){},replaceChildren(){}},'#standing-status':{},'#standing-source':{},'#standings-retry':{}
 };
 const document={documentElement:{lang:'en',dataset:{}},visibilityState:'visible',querySelector:s=>nodes[s],
  querySelectorAll:()=>[],addEventListener:(event,fn)=>{events[event]=fn;}};
 const fetch=(_,{signal})=>{signals.push(signal);return new Promise(()=>{});};
 const window={matchMedia:()=>({addEventListener(){}})};
 new Function('fetch','window','document','Option','matchMedia','setTimeout',script)(fetch,window,document,class{},window.matchMedia,()=>0);
 events.visibilitychange();
 assert.equal(signals.length,1);
 nodes['#standing-category'].value='constructors';
 nodes['#standing-category'].onchange();
 assert.equal(signals.length,2);
 assert.equal(signals[0].aborted,true);
 assert.equal(signals[1].aborted,false);
});
test('both public assets can execute in a single document without duplicate lexical declarations',async()=>{
 const {websiteRoute}=await import('../worker/website.js');
 const paths=['/assets/race-features.js','/assets/website.js'];
 const scripts=await Promise.all(paths.map(path=>websiteRoute(new Request('https://preview.invalid'+path)).text()));
 assert.doesNotThrow(()=>new Function(scripts.join('\n')));
});
