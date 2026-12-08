/* Continue an existing real-menu controller session. Only button operations. */
const fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),folder=path.join(root,'verification-current/v106-stage6-manual-input');
async function call(route,body={}){const url=fs.readFileSync(path.join(folder,'endpoint.txt'),'utf8').trim();const res=await fetch(url+route,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});const data=await res.json();if(!res.ok)throw Error(JSON.stringify(data));return data;}
(async()=>{
 const start=Date.now();let best=-Infinity,stale=0,lastFrame=0,middle=false;
 for(let turn=0;turn<12000;turn++){
  const q=await call('/auto');
  if(turn%20===0)console.log(JSON.stringify({turn,frame:q.frame,x:q.worldX,y:q.y,state:q.state,lives:q.reserves+1,plan:q.lastPlan?.method}));
  if(!middle&&q.worldX>=1700&&q.state===1){await call('/shot',{label:'middle'});middle=true;}
  if(q.boss&&q.state===1){await call('/shot',{label:'boss'});await call('/finish');console.log('REACHED_NATIVE_BOSS');return;}
  if(q.worldX>best+2){best=q.worldX;stale=0;}else stale+=Math.max(0,q.frame-lastFrame);lastFrame=q.frame;
  if(stale>1600||Date.now()-start>20*60*1000){await call('/finish');console.log(JSON.stringify({blocked:'Controller path did not advance; raw inputs retained',best,q}));return;}
 }
})().catch(e=>{console.error(e);process.exitCode=1;});
