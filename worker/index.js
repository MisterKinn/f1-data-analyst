import {FEATURES} from './features.js';
import {circuitFit} from './simulation.js';
import {calendarRoute} from './calendar-refresh.js';
import {PREFERENCE_TOOLS} from './personalization.js';
import {EXTERNAL_MCP_UNAVAILABLE} from './external-mcp.js';
import {CREW_TOOLS} from './crew.js';
import {accountRoute,firebaseIdentity} from './accounts.js';
import {googleAuthRoute,googleIdentity} from './google-auth.js';
import {OFFICIAL_TOOLS} from './official.js';
import {WEC_LIVE_TOOLS,wecRoutes} from './wec_live.js';
import {RESEARCH_TOOLS} from './research.js';
import {rulesRoutes} from './rules.js';
import {patentRoutes} from './patents.js';
import {OPENF1_TOOLS} from './openf1.js';
import {alertsRoute} from './doc-alerts-web.js';
import {forecastFor} from './lapsim/forecast.js';
import {standingsRoute,STANDINGS_TOOLS} from './standings.js';
import {raceResultsRoute} from './race-results.js';
import {hostCollectorRoute} from './collector-auth.js';
import {COLLECTOR_SETUP_TOOLS,collectorKitRoute} from './collector-setup.js';
import {fleetAdminRoute,hostLinkRoute,isOwner,collectorStatusRoute} from './collector-fleet.js';
import {LIVE_TOOLS,liveRoutes,cloudConfigured} from './live.js';
import {WEC_TOOLS} from './wec.js';
import {FIA_TOOLS} from './fia.js';
import {deployRoute} from './deploy_events.js';
import {mcpRoute} from './routes/mcp.js';
import {websitePageRoute} from './routes/website.js';
export {buildLiveBriefing} from './live-briefing.js';

const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store'}});
const SOURCE_POLICY={records:'FIA documents, championship standings and cited web search (F1)',wec_post_session:'Al Kamel official WEC results',live_session:'FastF1',f1_post_session:'OpenF1 (on demand, not stored)',official_evidence:'FIA',rule:'Route by task: FastF1 directly for live sessions, OpenF1 tools for completed-session laps and telemetry, FIA documents and cited web search for published F1 records, Al Kamel for published WEC sessions, FIA for official documents.',records_fields:['seasons','events','session_results','grid','standings','driver_team_history','statistics','circuits','manufacturers'],live_fields:['lap_sector_state','tyre_stints','weather','race_control','session_status','team_radio_metadata','audio_stream_links','latest_car_data','latest_position'],official_fields:['regulations','ADUO','car_updates','PU_usage','driver_meeting','steward_decisions'],historical_fastf1:true,car_telemetry:true,telemetry_mode:'session_accumulation_and_fastf1_historical_reload',complete_lap_telemetry:true,requires_local_collector:true,live_fallback:false,errors_are_not_missing_data:true};
import {raceCard} from './race-card.js';
import {countUsage,usagePage} from './usage.js';
export default{async fetch(request,env,ctx){
 const deployment=await deployRoute(request,env);if(deployment)return deployment;
 const path=new URL(request.url).pathname;
 if(path==='/race-card.png')return raceCard(request);
 if(path==='/api/usage')return countUsage(request,env);
 const firebase=firebaseIdentity(request);
 const hostUpload=FEATURES.liveTiming?await hostCollectorRoute(request,env):null;if(hostUpload)return hostUpload;
 const kit=FEATURES.liveTiming?collectorKitRoute(request):null;if(kit)return kit;
 const live=FEATURES.liveTiming?await liveRoutes(request,env,firebase):null;if(live)return live;
 const wecLive=FEATURES.liveTiming?await wecRoutes(request,env,firebase):null;if(wecLive)return wecLive;
 const rules=await rulesRoutes(request,env);if(rules)return rules;
 const patents=await patentRoutes(request,env);if(patents)return patents;
 if(path==='/api/mcp')return new Response(JSON.stringify({error:EXTERNAL_MCP_UNAVAILABLE}),{status:401,headers:{'content-type':'application/json','cache-control':'no-store'}});
 if(path==='/api/lapsim/fit' && request.method==='GET'){
  const p=new URL(request.url).searchParams;
  const result=circuitFit(p.get('car'),p.get('vs'),Number(p.get('start')));
  return Response.json(result || {error:'Invalid pair'}, {status:result?200:400,headers:{'cache-control':result?'public, max-age=300, s-maxage=3600':'no-store'}});
 }
 const calendar=await calendarRoute(request,env,ctx);if(calendar)return calendar;
 const standings=await standingsRoute(request,env,ctx);if(standings)return standings;
 const raceResults=await raceResultsRoute(request,env);if(raceResults)return raceResults;
 const auth=await googleAuthRoute(request,env);if(auth)return auth;
 const google=firebase||(!path.startsWith('/assets/')&&!path.startsWith('/api/')&&path!=='/mcp'?await googleIdentity(request,env):null);
 if(path==='/usage')return google&&await isOwner(env,google)?usagePage(env):new Response(null,{status:404,headers:{'cache-control':'private, no-store'}});
 const alertsOwner=/^\/(?:alerts$|api\/push\/|api\/doc-alerts\/)/.test(path)&&google?await isOwner(env,google):false;
 const alertsResponse=await alertsRoute(request,env,{google,owner:alertsOwner,ctx});if(alertsResponse)return alertsResponse;
 const fleetAdmin=FEATURES.liveTiming?await fleetAdminRoute(request,env,google):null;if(fleetAdmin)return fleetAdmin;
 const collectorStatus=FEATURES.liveTiming?await collectorStatusRoute(request,env,google):null;if(collectorStatus)return collectorStatus;
 const hostLinking=FEATURES.liveTiming?await hostLinkRoute(request,env,google):null;if(hostLinking)return hostLinking;
 const accountResponse=await accountRoute(request,env,google,ctx);if(accountResponse)return accountResponse;
 const website=await websitePageRoute(request,env,{google,alertsOwner});if(website)return website;
 // race-week forecast for /simulation (step 8, docs/lapsim-forecast.md): Open-Meteo read here and cached per track and hour, never from the browser
 if(path==='/api/lapsim/forecast'&&request.method==='GET')return new Response(JSON.stringify(await forecastFor(new URL(request.url).searchParams.get('track')||'',env)),{headers:{'content-type':'application/json; charset=utf-8','cache-control':'public, max-age=300'}});
 if(path==='/api/status'&&request.method==='GET'){if(!request.headers.get('oai-authenticated-user-id'))return json({error:'Authentication required'},401);return json({tools:FIA_TOOLS.length+LIVE_TOOLS.length+OPENF1_TOOLS.length+WEC_TOOLS.length+WEC_LIVE_TOOLS.length+RESEARCH_TOOLS.length+OFFICIAL_TOOLS.length+STANDINGS_TOOLS.length+PREFERENCE_TOOLS.length+CREW_TOOLS.length+COLLECTOR_SETUP_TOOLS.length+1,provider:'FastF1 + FIA + Al Kamel',live_storage_configured:!!env.BUCKET,live_feed_connected:null,telemetry:true,telemetry_mode:'session_accumulation_and_fastf1_historical_reload',source_policy:{...SOURCE_POLICY,requires_local_collector:!cloudConfigured(env),cloud_configured:cloudConfigured(env)}});}
 return mcpRoute(request,env,ctx);
}};
