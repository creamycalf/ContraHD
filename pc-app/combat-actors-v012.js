/* Combat has no independent particle clock. Every HD projectile/impact/ring
 * uses the original displayed OAM pose, CHR hashes, palette and visibility.
 * Original alternate-frame bullet multiplexing must remain visible as-is. */
class CombatActorPresenter extends CampaignActorPresenter {
 async init(){
  await super.init();this.ready=false;
  const pages=await fetch('../art/v033-campaign/actor-sheets.json').then(r=>r.json());
  const previous=this.campaign.slice(),combat=await this.loadCampaignPages(pages);
  // Retire only exact source-shape duplicates. Do not retire all states sharing
  // a sprite code: a Boss can use that code with a different native CHR bank.
  const signature=r=>JSON.stringify(r.parts.map(p=>[p.x,p.y,p.tile,p.attr,p.hashes,p.recoil]));
  const replaced=new Set(combat.map(signature));
  this.campaign=[...combat,...previous.filter(r=>!replaced.has(signature(r)))];
  this.combatFrames=combat;this.ready=true;
 }
}
