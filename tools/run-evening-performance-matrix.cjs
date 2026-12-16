/* Sequential performance matrix: one GPU workload at a time. */
const {spawn}=require('child_process'),fs=require('fs'),path=require('path');
const root=path.resolve(__dirname,'..'),base='evening-performance-matrix';
async function main(){const rows=[];for(const mode of ['stretch','wide','original'])for(const [width,height]of [[1280,720],[1920,1080]]){
 const folder=`${base}/${mode}-${height}`;
 const env={...process.env,CONTRA_PERF_VERSION:'v107',CONTRA_PERF_FOLDER:folder,CONTRA_PERF_WIDTH:String(width),CONTRA_PERF_HEIGHT:String(height),CONTRA_PERF_MODE:mode,CONTRA_PERF_MENU:'1'};
 const code=await new Promise(resolve=>spawn(process.execPath,[path.join(__dirname,'measure-browser-performance.cjs'),'--perf-stages=1,2,3,4,5,6,7,8','--perf-seconds=120','--perf-profile=off'],{cwd:root,env,stdio:'inherit'}).on('exit',resolve));
 const file=path.join(root,'verification-current',folder,'report.json');if(fs.existsSync(file))rows.push(...JSON.parse(fs.readFileSync(file)).cases.map(x=>({...x,source:folder+'/report.json'})));
 fs.writeFileSync(path.join(root,'verification-current',base,'matrix.json'),JSON.stringify({scope:'Browser only; actual menu entries; exe soak separate',complete:rows.length===48,rows},null,2));
 console.log('Finished',mode,height,'cases',rows.length,'exit',code);if(code)throw Error('Matrix child failed');
 }}main().catch(e=>{console.error(e);process.exitCode=1});
