/* Exact native rear-facing player poses used in both depth-view bases. */
class WholeCampaignActors extends StageOneActorPresenter {
 async init(){await super.init();const pages=await fetch('../art/v018-worlds/reference/actor-sheets.json').then(r=>r.json()),previous=this.campaign.slice();this.basePlayerCampaign=await this.loadCampaignPages(pages);for(const r of this.basePlayerCampaign)if(r.code>=80&&r.code<=83)for(const part of r.parts)part.recoil=part.y<-10;this.campaign=previous;
  const aliases=await fetch('../art/v018-worlds/reference/combat-aliases.json').then(r=>r.json());for(const r of aliases){const art=this.combatFrames.find(a=>a.code===r.reuse_code);if(!art)throw Error('Missing base explosion artwork');this.campaign.unshift({...art,...r,index:'base-'+art.index,tints:new Map()});}
 }
 // The original base-boss screen sets bit 7 and retains base player poses.
 resolve(nes,p){if(p&&(nes.cpu.mem[0x40]&0x81)){
  const s=this.resolveEnemy(nes,p,-10,this.basePlayerCampaign,'base-player');if(s)return s;
  // Shared somersault/death poses retain the same exact raster in the bases.
  const key=ContraJP.shapeKey(nes.ppu,p),a=this.frames.get(key);if(a)return{...a,flip:false,key};const b=this.frames.get(ContraJP.shapeKey(nes.ppu,p,true));if(b)return{...b,flip:true,key};
 }return super.resolve(nes,p);}
}
