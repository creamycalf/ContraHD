/* First runtime consumer of the shared world model. Native gameplay remains
 * authoritative until the object execution bridge is implemented and tested. */
class SceneRenderer088 extends SceneRenderer086 {
 async init(){
  await super.init();this.wideWorld=new CampaignWorld088(this.campaign,this.sourceRecords);
  const restore=ContraJP.restoreState;
  ContraJP.restoreState=(core,state)=>{const result=restore(core,state);if(core===this.worldCore088)this.wideWorld.reset();return result;};
 }
 draw(...args){
  const ppu=args[1],stage=args[2],s=this.worldStages?.[stage];
  if(this.wideWorld&&ppu?.nes&&this.worldCore088!==ppu.nes){this.wideWorld.reset();this.worldCore088=ppu.nes;}
  if(this.wideWorld&&s?.kind!=='rooms'&&ppu?.nes?.cpu.mem[0x2c]===4){
   const origin=this.getOrigin(s,ppu),surface=args[6];
   if(surface&&!ppu.nes.worldTiles095)this.worldObservation088={stage:stage+1,cells:this.wideWorld.observe(stage,origin,(x,y)=>surface.codeAt(ppu.nes.cpu.mem,x,y)),origin};
  }
  return super.draw(...args);
 }
}
