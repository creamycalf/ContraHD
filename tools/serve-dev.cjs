'use strict';
const http=require('node:http'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const MIME={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.json':'application/json','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.gz':'application/gzip','.ogg':'audio/ogg','.mp3':'audio/mpeg','.m4a':'audio/mp4','.wav':'audio/wav','.woff2':'font/woff2'};
function createDevServer(root=path.resolve(__dirname,'..'),romOverride){
 root=fs.realpathSync(root);const rom=romOverride||path.join(root,'private','local-game.nes');
 if(!fs.existsSync(rom))throw Error('Place your matching local ROM at private/local-game.nes before starting.');
 if(crypto.createHash('sha1').update(fs.readFileSync(rom)).digest('hex')!=='376836361f404c815d404e1d5903d5d11f4eff0e')throw Error('Local ROM does not match the supported Japanese version.');
 return http.createServer((req,res)=>{
  const end=(code,text)=>{res.writeHead(code,{'Content-Type':'text/plain; charset=utf-8','X-Content-Type-Options':'nosniff'});res.end(text);};
  if(!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host||''))return end(403,'Local host only');
  if(!['GET','HEAD'].includes(req.method))return end(405,'Read only');
  let file;
  try{
   let url=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
   if(url==='/'||url==='/pc-app'){res.writeHead(302,{Location:'/pc-app/','Cache-Control':'no-store'});return res.end();}
   if(url==='/pc-app/')url='/pc-app/preview.html';
   if(url==='/local-game.nes')file=rom;
   else{
    if(!/^\/(pc-app|playtest|art)\//.test(url)||url.split('/').some(p=>p.startsWith('.')||p.includes('\\')))return end(403,'Not available');
    file=fs.realpathSync(path.resolve(root,'.'+url));
    if(!['pc-app','playtest','art'].some(dir=>file.startsWith(path.join(root,dir)+path.sep)))return end(403,'Not available');
   }
   const stat=fs.statSync(file);if(!stat.isFile())return end(404,'Not found');
   res.writeHead(200,{'Content-Type':file===rom?'application/octet-stream':MIME[path.extname(file)]||'application/octet-stream','Content-Length':stat.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
   if(req.method==='HEAD')return res.end();fs.createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  }catch{return end(404,'Not found');}
 });
}
if(require.main===module){
 try{const port=Number(process.env.CONTRA_DEV_PORT||0);if(!Number.isInteger(port)||port<0||port>65535)throw Error('Invalid CONTRA_DEV_PORT');const server=createDevServer();server.on('error',e=>{console.error(e.message);process.exitCode=1;});server.listen(port,'127.0.0.1',()=>console.log('ContraHD development preview: http://127.0.0.1:'+server.address().port+'/\nWidescreen migration is unfinished. Press Ctrl+C to stop.'));}catch(e){console.error(e.message);process.exitCode=1;}
}
module.exports={createDevServer};
