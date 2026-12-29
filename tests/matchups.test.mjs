import test from 'node:test';
import assert from 'node:assert/strict';
import {bindMatchups} from '../worker/matchups.js';

function fixture(load) {
  const element = () => {
    const attrs = new Map();
    return {dataset:{}, setAttribute:(k,v)=>attrs.set(k,v), getAttribute:k=>attrs.get(k),
      removeAttribute:k=>attrs.delete(k), toggleAttribute:(k,v)=>v?attrs.set(k,''):attrs.delete(k)};
  };
  const stage = element();
  stage.querySelector = () => ({src:'https://example.test/assets/lapsim-client.js?v=abc'});
  const links = ['a','b','c','d'].map(id=>({
    ...element(), href:'https://example.test/simulation?vs='+id, dataset:{preview:'/'+id}
  }));
  links[0].setAttribute('aria-current','true');
  const events = [];
  bindMatchups(stage,links,load,{available:()=>true,pending:()=>{},
    ready:a=>events.push(a.dataset.preview),failed:()=>events.push('failed')});
  return {stage,links,events,click:i=>links[i].onclick({preventDefault(){}})};
}

test('a burst of choices keeps the last request and restores the controls', async()=>{
  const seen=[];
  const {stage,links,events,click}=fixture(async url=>seen.push(url));
  const first=click(1);
  click(2);
  click(3);
  assert.equal(stage.inert,true);
  await first;
  assert.deepEqual(seen,['/b?v=abc','/d?v=abc']);
  assert.deepEqual(events,['/b','/d']);
  assert.equal(stage.dataset.rival,'d');
  assert.equal(stage.inert,false);
  assert.equal(stage.getAttribute('aria-busy'),undefined);
  assert.equal(links[3].getAttribute('aria-current'),'true');
  assert.ok(links.every(a=>a.getAttribute('data-pending')===undefined));
});

test('an unavailable preview falls back and a double failure preserves the last race for retry', async()=>{
  let offline=false;
  const {stage,links,events,click}=fixture(async url=>{
    if (offline || url.startsWith('/')) throw Error('offline');
  });
  await click(1);
  offline=true;
  await click(2);
  assert.equal(stage.dataset.rival,'b');
  assert.equal(links[1].getAttribute('aria-current'),'true');
  assert.equal(stage.inert,false);
  offline=false;
  await click(2);
  assert.deepEqual(events,['/b','failed','/c']);
});

test('modified clicks keep browser navigation and selecting the current race does no work',async()=>{
  const {links,click,events}=fixture(()=>assert.fail('unexpected load'));
  await links[2].onclick({metaKey:true,preventDefault:()=>assert.fail('modified click')});
  await click(0);
  assert.deepEqual(events,[]);
});
