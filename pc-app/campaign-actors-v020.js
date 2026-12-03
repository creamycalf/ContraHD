/* Audit fixes: exact observed source poses, both players, native palette/facing.
 * Only presentation is extended; no native state or animation timer is changed. */
class AuditedCampaignActors extends WholeCampaignActors {
 async init(){
  await super.init();const root='../art/v020-audit/',[records,image]=await Promise.all([fetch(root+'reference/actor-records.json').then(r=>r.json()),new Promise((ok,no)=>{const i=new Image();i.onload=()=>ok(i);i.onerror=no;i.src=root+'missing-actors.png';})]);
  const extras=[];for(const r of records){let sprite=image;if(r.singleImage){sprite=new Image();sprite.src=root+r.singleImage;await sprite.decode();}const grid=r.singleImage?1:2;const c=document.createElement('canvas');c.width=sprite.width/grid;c.height=sprite.height/grid;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(sprite,r.cell%grid*c.width,Math.floor(r.cell/grid)*c.height,c.width,c.height,0,0,c.width,c.height);const a=cx.getImageData(0,0,c.width,c.height).data;let l=c.width,t=c.height,rr=-1,b=-1;for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++)if(a[(y*c.width+x)*4+3]>180){l=Math.min(l,x);t=Math.min(t,y);rr=Math.max(rr,x);b=Math.max(b,y);}if(rr<l)throw Error('Missing audited pose');extras.push({...r,image:sprite,sx:r.cell%grid*c.width+l,sy:Math.floor(r.cell/grid)*c.height+t,sw:rr-l+1,sh:b-t+1,source:'v020-audit/'+(r.singleImage||'missing-actors.png'),tints:new Map()});}
  this.campaign=[...extras,...this.campaign];
  const aliases=await fetch('../art/v035-audit/actor-aliases.json').then(r=>r.json());for(const r of aliases){const source=this.campaign.find(s=>s.index===r.reuseIndex);if(!source)throw Error('Missing native pose alias artwork');this.campaign.unshift({...source,...r,tints:new Map()});}
 }
 resolveSecond(nes,p){if(!p)return null;const pool=nes.cpu.mem[0x40]&0x81?this.basePlayerCampaign:this.playerCampaign,s=this.resolveEnemy(nes,p,-9,pool,'second-player');return s?{...s,secondPlayer:true}:null;}
 paletteArt(s,ppu){
  // Player two uses red clothing. A whole-image nearest-palette conversion
  // turns painted skin grey; preserve skin and recolor only blue clothing.
  const red=ppu.sprPalette[6],r=red&255,g=red>>8&255,b=red>>16&255;
  if(!s.secondPlayer||[...s.paletteMap.values()].some(v=>v!==1)||r<=g*1.5||r<=b*1.5)return super.paletteArt(s,ppu);
  const key='second-player-clothing/'+red;if(s.tints.has(key))return s.tints.get(key);
  const c=document.createElement('canvas');c.width=s.sw;c.height=s.sh;const cx=c.getContext('2d',{willReadFrequently:true});cx.drawImage(s.image,s.sx,s.sy,s.sw,s.sh,0,0,c.width,c.height);const im=cx.getImageData(0,0,c.width,c.height),a=im.data;
  for(let i=0;i<a.length;i+=4){const rr=a[i],gg=a[i+1],bb=a[i+2];if(a[i+3]&&bb>rr*1.18&&bb>gg*1.08){a[i]=bb;a[i+1]=gg*.6;a[i+2]=rr*.65;}}
  cx.putImageData(im,0,0);const art={image:c,sx:0,sy:0,sw:c.width,sh:c.height};s.tints.set(key,art);return art;
 }
 hiddenEntities(nes,hd){const hidden=new Set(super.hiddenEntities(nes,hd));if(hd&&this.resolveSecond(nes,ContraJP.getEntity(nes.ppu,1)))hidden.add(1);return hidden;}
 player(ctx,nes){super.player(ctx,nes);const p=ContraJP.getEntity(nes.ppu,1),s=this.resolveSecond(nes,p);this.secondDraw={visible:!!p,hd:!!s,index:s?.index};if(s)this.drawCampaignFrame(ctx,nes,p,s);}
}
