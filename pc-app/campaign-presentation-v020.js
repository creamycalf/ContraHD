/* Preserve all original portrait reveal/radio states; replace the debris art. */
class AuditedCampaignPresentation extends CampaignPresentation {
 async init(){await super.init();const image=new Image();image.src='../art/v020-audit/clear-portrait.png';await image.decode();this.portrait=image;}
}
