/* Pixel-measure where the player lands on the stretch canvas vs where his ROM foot maps. With and without barrier. */
const {open,begin}=require('./lib.cjs'),fs=require('fs');const [,,DIR,ST,ov='']=process.argv;
(async()=>{const j=JSON.parse(fs.readFileSync(`${DIR}/stage${ST}.json`)),override={};for(const f of ov.split(',').filter(Boolean))override[f]='pc-app/'+f;const g=await open({override,dpr:1.5});try{await begin(g.p,ST-1,j.out[2].state);
 const r=await g.p.evaluate(async st=>{const out=[];for(const bar of [0,0x60])for(const face of [6,7])for(const X of [40,80,128,176,215]){ContraJP.restoreState(nes,st);actors.reset();lastLevel=-1;updateLevel();const m=()=>nes.cpu.mem;
   for(let i=0;i<16;i++)m()[0x4b8+i]=0;for(let i=0;i<40;i++){for(let b=0;b<8;b++)nes.buttonUp(1,b);for(let e=0;e<16;e++)m()[0x4b8+e]=0;m()[0x334]=X;if(i<3)nes.buttonDown(1,face);deferFramePaint=true;tick()}
   m()[0xb0]=bar;m()[0xae]=0;for(let h=0;h<10;h++){m()[0xb0]=bar;m()[0x334]=X;tick();if(ContraJP.getPlayer(nes.ppu))break}deferFramePaint=false;
   const hud=presentation.drawHUD;presentation.drawHUD=()=>{};const en=actors.enemies,pp=particles.paint;actors.enemies=()=>{};particles.paint=()=>{};paint();
   const f=nativeForeground088,d=f.getContext('2d').getImageData(0,0,f.width,960).data;let l=1e9,rr=-1,t=1e9,bt=-1;for(let y=0;y<960;y+=2)for(let x=0;x<f.width;x+=2)if(d[(y*f.width+x)*4+3]>200){l=Math.min(l,x);rr=Math.max(rr,x);t=Math.min(t,y);bt=Math.max(bt,y)}
   presentation.drawHUD=hud;actors.enemies=en;particles.paint=pp;const p=ContraJP.getPlayer(nes.ppu),k=sceneStretchAudit.k,w=sceneStretchAudit.width;
   out.push([bar?'barrier':'normal',face===6?'L':'R','rom',m()[0x334],'bboxoff',p?p.x+p.w/2-m()[0x334]:null,'drawn centre err(native px)',+(((l+rr)/2-(w/2+k*(m()[0x334]-128)*4))/4).toFixed(1),'h',((bt-t)/4).toFixed(0)].join(' '))}return out},j.out[2].state);
 console.log(r.join('\n'));
}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
