// Shared read-through cache: last verified values expire after 24 hours on failure.
import {storageDomain} from './storage-domains.js';
export const PUBLISHED_TTL=300000,MAX_STALE=86400000;
const instances=new WeakMap(),MAX_ENTRIES=64,MAX_BYTES=4*1024*1024;
const valid=(value,time)=>value&&Number.isFinite(value.checkedAt)&&time>=value.checkedAt&&value.data&&typeof value.data==='object';
const response=(value,time,stale=false)=>({...value.data,cached:true,stale,cache_age_seconds:Math.floor((time-value.checkedAt)/1000)});
const encoder=new TextEncoder();
function remember(state,key,value,body=JSON.stringify(value),bytes=encoder.encode(body).length){
 const previous=state.values.get(key);if(previous){state.bytes-=previous.bytes;state.values.delete(key);}
 if(bytes>840000)return;
 while(state.values.size>=MAX_ENTRIES||state.bytes+bytes>MAX_BYTES){const first=state.values.keys().next().value;state.bytes-=state.values.get(first).bytes;state.values.delete(first);}
 state.values.set(key,{body,bytes,checkedAt:value.checkedAt});state.bytes+=bytes;
}
export async function cachedPublished(env,key,load,{ttl=PUBLISHED_TTL,maxStale=MAX_STALE,now=Date.now}={}){
 const binding=env.BUCKET||env,storage='published-cache/v1/'+key;
 const bucket=storageDomain(env.BUCKET,'published');
 let state=instances.get(binding);if(!state){state={values:new Map(),pending:new Map(),bytes:0};instances.set(binding,state);}
 const hit=state.values.get(storage),time=now();
 if(hit&&time>=hit.checkedAt&&time-hit.checkedAt<ttl){
  state.values.delete(storage);state.values.set(storage,hit);
  return response(JSON.parse(hit.body),time);
 }
 // Share the storage read too, without sharing different freshness policies.
 const taskKey=JSON.stringify([storage,ttl,maxStale]);
 if(state.pending.has(taskKey))return structuredClone(await state.pending.get(taskKey));
 const task=(async()=>{
  // A failed put can leave storage behind memory. Respect a confirmed miss,
  // but consider a concurrent refresh even if the original lookup missed.
  let old=null,missing=false;
  if(bucket)try{const object=await bucket.get(storage);missing=!object;if(object)old=await object.json();}catch{/* Use verified memory during outages. */}
  const latest=at=>{
   const entry=state.values.get(storage)||hit;
   if(!entry||(missing&&entry===hit)||entry.checkedAt>at)return old;
   if(valid(old,at)&&old.checkedAt>=entry.checkedAt)return old;
   return JSON.parse(entry.body);
  };
  const checked=now();
  const stored=old;
  old=latest(checked);
  if(old===stored&&valid(old,checked)&&checked-old.checkedAt<maxStale)remember(state,storage,old);
  if(valid(old,checked)&&checked-old.checkedAt<ttl)return response(old,checked);
  try{
   const data=await load(),value={checkedAt:now(),data},body=JSON.stringify(value);
   const bytes=encoder.encode(body).length;
   if(bucket&&bytes<=840000)try{await bucket.put(storage,body);}catch{}
   const current=state.values.get(storage);
   if(valid(value,now())&&(!current||current.checkedAt<=value.checkedAt))remember(state,storage,value,body,bytes);
   return {...data,cached:false,stale:false,cache_age_seconds:0};
  }catch(error){
   const failedAt=now();
   old=latest(failedAt);
   if(valid(old,failedAt)&&failedAt-old.checkedAt<ttl)return response(old,failedAt);
   if(valid(old,failedAt)&&failedAt-old.checkedAt<maxStale)return response(old,failedAt,true);
   throw error;
  }
 })();
 const tracked=state.pending.size<128;if(tracked)state.pending.set(taskKey,task);
 try{return structuredClone(await task);}finally{if(tracked&&state.pending.get(taskKey)===task)state.pending.delete(taskKey);}
}
