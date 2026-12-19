/* Native collision for a stage, from live nametables (page overflow rows excluded), plus the art actually shown.
   Landing check: drops the player in real states and records where the ROM makes him stand. */
const {open,begin}=require('./lib.cjs'),fs=require('fs');const DIR=process.argv[2];
(async()=>{const all=JSON.parse(fs.readFileSync(DIR+'/states3.json'));const g=await open();try{await begin(g.p,2,all[3].state);
 const r=await g.p.evaluate(async sts=>{const W=renderer.wideWorld,s=W.stages[2],src=s.source,lim=src.header.slice(9,12),rec=W.records,H=src.screen_count*240;
  const truth={};for(const page of src.screens){const top=(src.screen_count-1-page.index)*240;for(let k=0;k<page.supertiles.length;k++){const q=rec.get(page.config+'/'+page.supertiles[k]);for(let qy=0;qy<2;qy++)for(let qx=0;qx<2;qx++){const ly=Math.floor(k/8)*32+qy*16;if(ly>=240)continue;const t=q.tiles[qy*8+qx*2],c=!t?0:t<lim[0]?1:t<lim[1]?0:t<lim[2]?2:3;truth[((k%8)*2+qx)+','+(top+ly)/16]=c;}}}
  const old={};for(let y=0;y<H/16;y++)for(let x=0;x<16;x++)old[x+','+y]=s.maps.get(0)[y*s.columns+x];
  const land=[];for(const st of sts){ContraJP.restoreState(nes,st);const m=nes.cpu.mem;for(let x=28;x<230;x+=8)for(const y0 of [50,90,130,170]){ContraJP.restoreState(nes,st);for(let b=0;b<8;b++)nes.buttonUp(1,b);m;const M=nes.cpu.mem;M[0x334]=x;M[0x31a]=y0;M[0xae]=0x80;for(let i=0x4b8;i<0x4c8;i++)M[i]=0;let prev=-1,still=0;for(let f=0;f<70&&still<4;f++){nes.frame();for(let i=0x4b8;i<0x4c8;i++)M[i]=0;const y=nes.cpu.mem[0x31a];still=y===prev?still+1:0;prev=y}const o=renderer.getOrigin(renderer.worldStages[2],nes.ppu);if(still>=4)land.push([nes.cpu.mem[0x334],o.y+prev,x,y0])}}
  const info={};for(const [k,v] of Object.entries(renderer.worldStages[2]))info[k]=v&&v.width?[v.constructor.name,v.width,v.height]:typeof v;
  const im=renderer.worldStages[2].image,c=document.createElement('canvas');c.width=1024;c.height=Math.round(1024*im.height/im.width);c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  return {truth,old,H,land,info,jpg:c.toDataURL('image/jpeg',.92)}},[4,7,10,13,15].map(i=>all[i].state));
 fs.writeFileSync(DIR+'/art3.jpg',Buffer.from(r.jpg.split(',')[1],'base64'));delete r.jpg;fs.writeFileSync(DIR+'/terrain3.json',JSON.stringify(r));console.log(JSON.stringify(r.info),r.H,r.land.length);
}finally{await g.close()}})().catch(e=>{console.error(e);process.exit(1)});
