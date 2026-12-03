for(const [type,name] of [[RefinedCampaignRenderer,'renderer'],[RefinedCampaignActors,'actors'],[CompleteCampaignPresentation,'presentation']]){
 const init=type.prototype.init;type.prototype.init=async function(...args){const result=await init.apply(this,args);boot059.phase(name);return result;};
}
