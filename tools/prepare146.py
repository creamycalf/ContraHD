from pathlib import Path
def update(name,data):
 def replace(key,change):
  nonlocal data
  assert data.count(key.encode())==1,name
  data=data.replace(key.encode(),change.encode())
 if name=='projection-sides.js':
  key=' window.drawProjectionSides='
  replace(key,''' // Native stage 3 stops the player center at x=25 and x=230.
 // Fade only the background beyond the boots, before actors and projectiles.
 window.waterfallEdges146=(ctx,left,width)=>{
  if(level!==2||!showHD||!materials||!(renderer.wholeStats?.origin?.y>0))return;
  const span=width*25/256;
  ctx.save();
  for(const dir of [1,-1]){
   const edge=dir===1?left:left+width;
   const g=ctx.createLinearGradient(edge,0,edge+dir*span,0);
   g.addColorStop(0,'rgba(2,10,15,.98)');
   g.addColorStop(.52,'rgba(2,10,15,.91)');
   g.addColorStop(.78,'rgba(2,10,15,.55)');
   g.addColorStop(1,'rgba(2,10,15,0)');
   ctx.fillStyle=g;ctx.fillRect(edge,0,dir*span,960);
  }
  ctx.restore();
 };
'''+key)
  key='  const fade=renderer.sceneTintState095'
  replace(key,"  if(stage===2&&origin>0){ctx.fillStyle='rgba(2,10,15,.58)';ctx.fillRect(0,0,width,height);}\n"+key)
 elif name=='game-modern-v088.js':
  key=" if(document.body.dataset.display==='original')window.drawCanopyOriginal106?.(ctx);"
  replace(key," if(play&&level===2&&document.body.dataset.display==='wide')window.waterfallEdges146?.(ctx,0,1024);\n"+key)
 else:
  key=' x.drawImage(nativeForeground088,0,0);window.sceneStretchAudit='
  replace(key," if(level===2)window.waterfallEdges146?.(x,left,width);\n"+key)
 return data
names=['projection-sides.js','scene-stretch.js','game-modern-v088.js']
for target,src in [('android146','mobile145/assets/www/pc-app'),('pc146','pc146test/resources/app/game/pc-app')]:
 out=Path('build-cache',target)
 out.mkdir(exist_ok=True)
 for name in names:(out/name).write_bytes(update(name,Path('build-cache',src,name).read_bytes()))
