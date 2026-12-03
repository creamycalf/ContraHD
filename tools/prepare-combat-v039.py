"""Versioned source, preserving delivered v038 files and native core."""
from pathlib import Path
R=Path(__file__).resolve().parents[1]
s=(R/'pc-app/combat-soft-v038.js').read_text(encoding='utf-8')
s=s.replace('class SoftCombatActors extends AuditedCampaignActors','class ShapeAwareCombatActors extends SoftCombatActors')
start=s.index(' drawCampaignFrame(ctx,nes,p,s){')
draw=s[start:s.rfind('\n}')]
# Inherit source frame resolution, row clipping and HD priority from v038.
head='''/* Preserve ring topology and full source-frame center at screen edges.
 * Positions, frames, native visibility rows and gameplay remain source-driven. */
class ShapeAwareCombatActors extends SoftCombatActors {
 constructor(){super();this.shapeAwareEnabled=true;this.effectShapeStats={rings:0,edgeFrames:0};}
'''
draw=draw.replace("  if(!this.softCombatEnabled||!this.isBlast(s))return super.drawCampaignFrame(ctx,nes,p,s);","  if(!this.shapeAwareEnabled||!this.softCombatEnabled||!this.isBlast(s))return super.drawCampaignFrame(ctx,nes,p,s);")
draw=draw.replace('  const w=right-left,h=bottom-top;', '''  const w=right-left,h=bottom-top;
  const ring=s.code===57||s.code===58;
  if(ring)this.effectShapeStats.rings++;
  if(left!==p.x||right!==p.x+p.w||top!==p.y||bottom!==p.bottom)this.effectShapeStats.edgeFrames++;''')
draw=draw.replace('   const dist=d[(y>>2)*w+(x>>2)],radial=Math.hypot((x+.5)/(w*2)-1,(y+.5)/(h*2)-1);', '''   const dist=d[(y>>2)*w+(x>>2)];
   // Compute the falloff in the full matched source frame, not the visible
   // intersection with the screen. Offscreen fire must not recenter/squash.
   const nx=(left+(x+.5)/4-s.x)/s.w*2-1,ny=(top+(y+.5)/4-s.y)/s.h*2-1;
   const radial=Math.hypot(nx,ny);''')
draw=draw.replace('   a[i+3]=Math.round(a[i+3]*smooth((dist-.2)/3)*smooth((1-radial)/.24));', '''   // Dissipating ring frames already have transparent centers and soft
   // outer arcs. The fire-ball oval mask used in v038 erased those arcs.
   const boundary=ring?smooth(dist/.85):smooth((dist-.2)/3);
   a[i+3]=Math.round(a[i+3]*boundary*(ring?1:smooth((1-radial)/.24)));''')
# Call the original actor painter once, avoiding the v038 effect mask twice.
draw=draw.replace('super.drawCampaignFrame(lx,nes,p,s);','AuditedCampaignActors.prototype.drawCampaignFrame.call(this,lx,nes,p,s);')
(R/'pc-app/combat-shapes-v039.js').write_text(head+draw+'\n}\n',encoding='utf-8')
s=(R/'pc-app/preview-v038.html').read_text(encoding='utf-8').replace('v0.38 · 第一关场景与爆炸修整','v0.39 · 爆炸扩散与边缘修整')
s=s.replace('<script src="game-unified-v038.js">','<script src="combat-shapes-v039.js"></script><script src="game-combat-v039.js">')
(R/'pc-app/preview-v039.html').write_text(s,encoding='utf-8')
s=(R/'pc-app/game-unified-v038.js').read_text(encoding='utf-8').replace('actors=new SoftCombatActors()','actors=new ShapeAwareCombatActors()')
(R/'pc-app/game-combat-v039.js').write_text(s,encoding='utf-8')
s=(R/'tools/run-continuation-v039.cjs').read_text(encoding='utf-8').replace('preview-v038.html','preview-v039.html').replace('ContraHD-PC-v038','ContraHD-PC-v039')
(R/'tools/run-combat-v039.cjs').write_text(s,encoding='utf-8')
print('v039 candidate prepared without changing v038 sources')
