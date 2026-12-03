/* Input-only stage-one tests exposed the native 0x18 low splash frame. */
class StageOneActorPresenter extends CombatActorPresenter {
 async init(){
  await super.init();this.ready=false;const pages=await fetch('../art/v013-stage1/reference/actor-sheets.json').then(r=>r.json());
  const previous=this.campaign.slice(),extra=await this.loadCampaignPages(pages);this.campaign=[...extra,...previous];
  const world=this.campaign.slice(),playerPages=await fetch('../art/v013-stage1/reference/player-sheets.json').then(r=>r.json());this.playerCampaign=await this.loadCampaignPages(playerPages);this.campaign=world;this.ready=true;
 }
 resolve(nes,p){if(this.ready&&nes.cpu.mem[0x30]===0&&p){const frame=this.resolveEnemy(nes,p,-10,this.playerCampaign,'player');if(frame)return frame}return super.resolve(nes,p)}
}
