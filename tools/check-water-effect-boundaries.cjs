/* Isolated presentation-module check. No live route or gameplay acceptance. */
const fs=require('fs'),path=require('path'),{chromium}=require('playwright'),{createDevServer}=require('./serve-dev.cjs');
const R=path.resolve(__dirname,'..'),Q=path.join(R,'verification-current',process.env.CONTRA_WATER_BOUNDARY_FOLDER||'seven-water-boundaries');
async function main(){
 fs.mkdirSync(Q,{recursive:true});const server=createDevServer();await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const browser=await chromium.launch({executablePath:'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true});
 const report={scope:'Isolated current river/waterfall modules: full-map mask bounds, repeated frozen phase and moving phase. Software readback canvases prevent GPU-to-CPU migration changing sub-alpha rounding. Synthetic renderer origins, no native core, not route/visual/physics acceptance.',cases:[],errors:[]};
 try{
  const page=await browser.newPage();page.on('pageerror',e=>report.errors.push(e.message));
  await page.route('**/pc-app/water-boundaries.html',route=>route.fulfill({contentType:'text/html',body:`<body data-display="original"><canvas id="screen" width="1024" height="960"></canvas><canvas id="stretch-screen" width="1707" height="960"></canvas><canvas id="wide-screen" width="1707" height="960"></canvas><script>
   const context=HTMLCanvasElement.prototype.getContext;HTMLCanvasElement.prototype.getContext=function(type,opts){return context.call(this,type,type==='2d'?{...opts,willReadFrequently:true}:opts);};
   const $=id=>document.getElementById(id),screen=$('screen');let nes={},level=0,effects=true,clock=1,origin={x:0,y:0};
   function gameplayPresentationActive(){return true;}
   const renderer={worldStages:[{},{},{}],getOrigin(){return origin;},wideWorld:{viewport(stage,o,ratio){return{x:o.x,width:ratio*240};}}};
   function paint(){for(const c of document.querySelectorAll('canvas'))c.getContext('2d').clearRect(0,0,c.width,c.height);}
   window.sceneStretchAudit={k:1707/1024};window.effectTileCopies=[];
   const draw=CanvasRenderingContext2D.prototype.drawImage;
   CanvasRenderingContext2D.prototype.drawImage=function(source,...args){if(this.canvas.id&&this.globalCompositeOperation==='screen'&&source instanceof HTMLCanvasElement&&source.height===240){const c=source.getContext('2d');window.effectTileCopies.push({width:source.width,height:240,data:c.getImageData(0,0,source.width,240).data.slice()});}return draw.call(this,source,...args);};
  </script><script src="river-highlights.js"></script><script src="waterfall-flow.js"></script></body>`}));
  await page.goto(`http://127.0.0.1:${server.address().port}/pc-app/water-boundaries.html`);
  await page.evaluate(()=>Promise.all(window.environmentResources106));
  for(const stage of [1,3]){
   const maskFile=stage===1?'environment-river/stage1-source-water-mask.png':'environment-waterfall/stage3-source-water-mask.png';
   await page.evaluate(async file=>{const im=new Image();im.src='../art/'+file;await im.decode();const c=document.createElement('canvas');c.width=im.width;c.height=im.height;c.getContext('2d').drawImage(im,0,0);window.boundaryMask={width:c.width,height:c.height,image:im,data:c.getContext('2d').getImageData(0,0,c.width,c.height).data};},maskFile);
   for(const mode of ['original','stretch','wide'])for(let at=0;at<=(stage===1?3072:1920);at+=stage===1?128:120){
    const row=await page.evaluate(({stage,mode,at})=>{
     level=stage-1;origin={x:stage===1?at:0,y:stage===3?at:0};document.body.dataset.display=mode;
     const sample=t=>{clock=t;effectTileCopies=[];paint();return effectTileCopies.at(-1);};
     const a=sample(1.011),b=sample(1.8),again=sample(1.019),mask=boundaryMask;
     let outside=0,changed=0,repeat=0,visible=0,maskPixels=0;const firstDiff=[];
     const width=mode==='wide'&&stage===1?Math.ceil(1707/960*240):256;
     const coverage=document.createElement('canvas');coverage.width=width;coverage.height=240;const cx=coverage.getContext('2d');cx.drawImage(mask.image,origin.x,origin.y,mode==='wide'&&stage===1?1707/960*240:256,240,0,0,width,240);const allowed=cx.getImageData(0,0,width,240).data;
     for(let y=0;y<240;y++)for(let x=0;x<width;x++){
      const alpha=allowed[(y*width+x)*4+3];
      if(alpha)maskPixels++;const i=(y*width+x)*4;
      if(a?.data[i+3]){visible++;if(!alpha)outside++;}
      for(let k=0;k<4;k++){changed+=Number((a?.data[i+k]||0)!==(b?.data[i+k]||0));repeat+=Number((a?.data[i+k]||0)!==(again?.data[i+k]||0));if(firstDiff.length<8&&(a?.data[i+k]||0)!==(again?.data[i+k]||0))firstDiff.push({x,y,k,a:a?.data[i+k],again:again?.data[i+k]});}
     }
     return {stage,mode,at,width,visible,maskPixels,outside,changed,repeat,firstDiff,errors:[window.riverHighlightsError,window.waterfallFlowError].filter(Boolean)};
    },{stage,mode,at});report.cases.push(row);
   }
  }
  report.passed=report.errors.length===0&&report.cases.every(x=>!x.outside&&!x.repeat&&!x.errors.length&&(!x.maskPixels||x.visible>0&&x.changed>0));
 }catch(e){report.errors.push(String(e.stack||e));report.passed=false;}
 finally{fs.writeFileSync(path.join(Q,'report.json'),JSON.stringify(report,null,2));await browser.close();server.close();}
 console.log(JSON.stringify({passed:report.passed,cases:report.cases.length,failures:report.cases.filter(x=>x.outside||x.repeat||x.errors.length||x.maskPixels&&(!x.visible||!x.changed)),errors:report.errors}));
 process.exitCode=report.passed?0:1;
}
main().catch(e=>{console.error(e);process.exitCode=1;});
