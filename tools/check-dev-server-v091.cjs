'use strict';
const assert=require('node:assert/strict'),http=require('node:http'),path=require('node:path'),fs=require('node:fs'),{createDevServer}=require('./serve-dev.cjs');
(async()=>{const root=path.resolve(__dirname,'..'),server=createDevServer(root);try{
 await new Promise((resolve,reject)=>{server.once('error',reject);server.listen(0,'127.0.0.1',resolve);});
 const request=(route,{method='GET',host}={})=>new Promise((resolve,reject)=>{const req=http.request({host:'127.0.0.1',port:server.address().port,path:route,method,headers:host?{Host:host}:{}},res=>{const chunks=[];res.on('data',b=>chunks.push(b));res.on('end',()=>resolve({status:res.statusCode,body:Buffer.concat(chunks),type:res.headers['content-type']}));});req.on('error',reject);req.end();});
 assert.equal((await request('/')).status,302);const entry=await request('/pc-app/');assert.equal(entry.status,200);assert.ok(entry.type.startsWith('text/html'));assert.ok(entry.body.toString().includes('live-world-v093.js'));assert.equal((await request('/local-game.nes',{method:'HEAD'})).body.length,0);
 for(const p of ['/private/local-game.nes','/.git/config','/art/%2e%2e/private/local-game.nes','/art/%5c..%5cprivate%5clocal-game.nes','/art/%00'])assert.ok((await request(p)).status>=400,p);
 assert.equal((await request('/pc-app/world-space-v088.js')).status,200);assert.equal((await request('/',{method:'POST'})).status,405);assert.equal((await request('/',{host:'example.com'})).status,403);
 const report={passed:true,entry:'pc-app/preview-v093.html',rootRedirect:true,staticAssets:true,head:true,privatePathsBlocked:true,readOnly:true,localHostOnly:true};fs.mkdirSync(path.join(root,'verification-v093'),{recursive:true});fs.writeFileSync(path.join(root,'verification-v093/dev-server-report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
 }finally{await new Promise(resolve=>server.close(resolve));}})().catch(e=>{console.error(e);process.exitCode=1;});
