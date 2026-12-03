from pathlib import Path
import json
R=Path(__file__).resolve().parents[1];Q=R/'verification-v047';Q.mkdir(exist_ok=True)
def method(file,start,end):
 s=(R/'pc-app'/file).read_text(encoding='utf8');return s[s.index(start):s.index(end,s.index(start))]
campaign=method('campaign-materials-v011.js',' async init(){',' extraTexture(')
old="for(const page of pages){const im=await this.load(base+page.name+'.png');images.set(page.name,im)}"
assert old in campaign
campaign=campaign.replace(old,"await Promise.all(pages.map(async page=>{const im=await this.load(base+page.name+'.png');images.set(page.name,im)}));")
old="const animatedLocations=new Map();for(const page of animatedPages){const image=await this.load(base+page.name+'.png');for(const r of page.records)animatedLocations.set(r.key,{page,r,image})}"
new="const animatedLocations=new Map(),animatedImages=await Promise.all(animatedPages.map(page=>this.load(base+page.name+'.png')));for(let n=0;n<animatedPages.length;n++){const page=animatedPages[n],image=animatedImages[n];for(const r of page.records)animatedLocations.set(r.key,{page,r,image})}"
assert old in campaign;campaign=campaign.replace(old,new)
world=method('campaign-whole-v020.js',' async init(){',' async installBaseMechanisms(')
world=world.replace('  this.worldStages=[];\n  for(const s of campaign.stages){','  this.worldStages=await Promise.all(campaign.stages.map(async s=>{')
world=world.replace('   this.worldStages.push(info);\n  }','   return info;\n  }));')
assert 'this.worldStages.push' not in world
world=world.replace("const info={...s,image:await this.load(root+s.art),field:new Uint8Array(await fetch(root+s.registration.name+'-uv.bin').then(r=>r.arrayBuffer()))};info.originalImage=info.image;","const [image,field]=await Promise.all([this.load(root+s.art),fetch(root+s.registration.name+'-uv.bin').then(r=>r.arrayBuffer())]);const info={...s,image,field:new Uint8Array(field)};info.originalImage=image;")
out='''/* Same atlas recipes and native state selection; only async loading order changes. */
(function(){
 const campaign=Object.getPrototypeOf(CampaignMaterialRenderer.prototype).init;
 const world=Object.getPrototypeOf(WholeCampaignRenderer.prototype).init;
'''
# The generated methods retain super in small subclasses, then replace the
# parent prototype methods. Their super target is the original parent class.
out='''/* Generated from v011/v020 initializers. Artwork, recipes, slots and insertion
 * order stay unchanged; only independent image/stage reads run concurrently. */
class ParallelMaterialInit047 extends MaterialRenderer {
'''+campaign+'''}
class ParallelWorldInit047 extends UnifiedStageOneRenderer {
'''+world+'''}
CampaignMaterialRenderer.prototype.init=ParallelMaterialInit047.prototype.init;
WholeCampaignRenderer.prototype.init=ParallelWorldInit047.prototype.init;
MaterialRenderer.prototype.load=function(src){return FastAssets047.image(src);};
RefinedCampaignRenderer.prototype.load=function(src){return FastAssets047.image(src);};
'''
base=method('materials-v010.js','  const vs=',' metadata(')
base=base[:base.rindex('\n }')]
out+='\nasync function setupBakedBase047(){const gl=this.gl,atlas=document.createElement(\'canvas\'),water=await this.load(\'../art/v013-stage1/water.png\');atlas.width=atlas.height=1;\n'+base+'\n}\n'
out+=(R/'tools/baked-loader-v047.js').read_text(encoding='utf8')
(R/'pc-app/loading-v047.js').write_text(out,encoding='utf8')
s=(R/'pc-app/game-refinements-v046.js').read_text(encoding='utf8').replace("version:'0.46.0'","version:'0.47.0'")
(R/'pc-app/game-loading-v047.js').write_text(s,encoding='utf8')
h=(R/'pc-app/preview-v046.html').read_text(encoding='utf8').replace('v0.46 · 环境氛围与加载优化','v0.47 · 高清资源加载优化')
h=h.replace('<script src="startup-ui-v025.js">','<script src="fast-assets-v047.js"></script><script src="startup-ui-v025.js">')
h=h.replace('<script src="game-refinements-v046.js">','<script src="loading-v047.js"></script><script src="game-loading-v047.js">')
(R/'pc-app/preview-v047.html').write_text(h,encoding='utf8')
print('Prepared v047 parallel atlas/stage loading. v046 files untouched.')
