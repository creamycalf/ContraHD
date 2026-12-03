from pathlib import Path
import shutil,json,hashlib
from PIL import Image
R=Path(__file__).resolve().parents[1]
A=R/'art/v016-scene';A.mkdir(exist_ok=True)
origin=Path(r'C:\Users\Administrator\.codex\generated_images\01a1fc9e-b06d-7331-b559-518bb41b46d2\exec-4a3b0ab4-9f00-4e45-8429-e0cd86e7f706.png')
shutil.copy2(origin,A/'grass-rock.png')
im=Image.open(origin);assert im.size==(2172,724)
manifest={'mode':'built-in image_gen','asset':'grass-rock.png','source':str(origin),'dimensions':list(im.size),'sha256':hashlib.sha256(origin.read_bytes()).hexdigest(),'byte_identical':(A/'grass-rock.png').read_bytes()==origin.read_bytes()}
(A/'production-manifest.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
s=(R/'pc-app/stage1-continuity-v015.js').read_text(encoding='utf-8')
s=s.replace('/* Continuous world-space materials inside source-proven terrain regions.', '/* v016: unified forest coordinates, rooted terrain transitions and source-scoped metal.\n * Continuous world-space materials inside source-proven terrain regions.')
s=s.replace("names.map(n=>this.load(base+n+'.png'))", "names.map(n=>this.load(n==='grass'?'../art/v016-scene/grass-rock.png':base+n+'.png'))")
s=s.replace('this.setupContinuousPass();', '''// Material identity comes from native recipes, never merely blue/white colours.
  const mechanicalIds=new Set([1,2,3,5,6,0x19,0x1a,0x1b,0x20,0x21,0x22,0x23,0x26,0x27,0x29,0x2a,0x2b,0x2f,0x30,0x31,0x32,0x33,0x35,0x36,0x37,0x3a,0x4c,0x4d,0x4e,0x4f,0x50,0x53,0x55,0x56,0x57,0x58,0x59,0x5a,0x5b,0x5c,0x5e,0x5f,0x60,0x61,0x62,0x63,0x64,0x65,0x66]);
  this.metalSlots=new Set();this.metalHashes=new Set();
  for(const list of s.recipes.values())for(const r of list){
   const gun=r.legacy&&r.kind===3&&!new Set([0x4f,0x50,0x51,0x52]).has(r.id),boss=r.config===13&&mechanicalIds.has(r.id),structure=r.legacy&&r.page.startsWith('structures');
   if(!gun&&!boss&&!structure)continue;this.metalSlots.add(r.slot);
   for(let k=0;k<16;k++){const row=k>>2,col=k&3,pal=(r.palette>>(((row>=2?2:0)+(col>=2?1:0))*2)&3)*4;if(pal<8||r.hashes[k]===blankHash)continue;this.metalHashes.add(r.hashes[k]+'/'+pal);}
  }
  this.metalTileSlots=new Set();for(const [key,slot]of s.tiles)if(this.metalHashes.has(key))this.metalTileSlots.add(slot);
  this.setupContinuousPass();''')
start=s.index('  const fs=`');end=s.index('\n  const compile=',start)
s=s[:start]+'''  const fs=`precision highp float;varying vec2 uv;uniform sampler2D baseImage,semantic,rock,forest,grass,mountain;uniform vec2 scroll;uniform float time,effects;uniform vec4 fade;
   vec2 repeatUV(vec2 v){return 1.-abs(mod(v,2.)-1.);}
   vec3 forestAt(vec2 p){float v=clamp((p.y+scroll.y-16.)/224.,.001,.999),wx=p.x+scroll.x;float wind=sin(wx*.036+time*1.5)*.6*pow(1.-v,2.)*effects;return texture2D(forest,vec2(repeatUV(vec2((wx+wind)/384.,0.)).x,v)).rgb*fade.y;}
   float brightness(vec3 c){return dot(c,vec3(.2126,.7152,.0722));}
   void main(){vec2 p=uv*vec2(256.,240.),q=floor(p);vec3 source=texture2D(baseImage,vec2(uv.x,1.-uv.y)).rgb;vec4 m=texture2D(semantic,(q+.5)/vec2(256.,240.));float cat=floor(m.r*255.+.5);vec3 result=source;
    if(cat>.5){float wx=p.x+scroll.x,wy=p.y+scroll.y,depth=m.g*255.+fract(p.y);vec3 art;
     vec3 stone=texture2D(rock,repeatUV(vec2(wx/256.,wy/256.))).rgb*fade.x;
     if(cat<1.5)art=stone;
     else if(cat<2.5)art=forestAt(p);
     else if(cat<3.5){
      // A short rooted lip blends into the SAME world-space rock underneath.
      vec3 lip=texture2D(grass,vec2(repeatUV(vec2(wx/192.,0.)).x,clamp((depth+1.)/32.,.001,.999))).rgb*fade.z;
      art=mix(lip,stone,smoothstep(5.,15.,depth));
     }else if(cat<4.5)art=texture2D(mountain,repeatUV(vec2(wx/192.,wy/128.))).rgb*fade.w;
     else {
      // Gloss follows the existing painted bevels and source state, with a
      // stable broad environment reflection across the assembled fortress.
      float l=brightness(source),blue=smoothstep(.03,.18,source.b-max(source.r,source.g));
      float wave=fract((wx+wy*.38)/140.),broad=exp(-pow((wave-.46)/.17,2.)),line=exp(-pow((wave-.28)/.018,2.));
      float brush=sin((wy*4.+sin(wx*.47)*.12)*3.14159)*.008;
      vec3 steel=mix(source,vec3(l*.86,l*.96,l*1.06),.72);
      vec3 silver=steel*(.72+broad*.4)+vec3(.16,.21,.25)*(broad*.45+line*.5)+brush;
      vec3 cobalt=source*(.72+broad*.65)+vec3(.10,.23,.40)*broad+vec3(.34,.51,.64)*line+brush*.5;
      float solid=smoothstep(.025,.13,l);
      // Native red cores, cavities and black voids retain their identity.
      float red=smoothstep(.03,.13,source.r-max(source.g,source.b));
      art=mix(source,mix(silver,cobalt,blue),solid*(1.-red));
     }
     float silhouette=smoothstep(.008,.045,max(source.r,max(source.g,source.b))),mask=m.b>.5?silhouette:1.;
     if(cat>3.5&&cat<4.5)mask=silhouette;
     if(cat>4.5)mask=1.;
     // Black in the UPPER source grass silhouette is distant forest, not a
     // horizontal void. This is background only; native ground edges stay put.
     if(cat>2.5&&cat<3.5){vec3 behind=depth<8.?forestAt(p):stone;result=mix(behind,art,silhouette);}
     else result=mix(source,art,mask);
    }gl_FragColor=vec4(clamp(result,0.,1.),1.);
   }`;'''+s[end:]
needle='  this.continuousPixels=[0,0,0,0,0];'
assert needle in s
s=s.replace(needle,'''  // Metal uses source-proven 32px recipes; 8px fallback is accepted only in
  // the native fortress CHR bank, covering original damage and gate changes.
  const bossBank=ppu.nes.mmap.toJSON().jpChrBanks?.[4]===68;
  for(let i=0;i<cat.length;i++){
   const o=i*4,flag=this.meta[o+3];if(flag===255||!this.meta[o])continue;
   const kind=flag%8,slot=this.meta[o]-1,tileSlot=slot+(Math.floor(flag/8)-1)*255;
   const metal=kind>=5?bossBank&&this.metalTileSlots.has(tileSlot):this.metalSlots.has(slot);
   if(metal&&ppu.bgAttrContext[Math.floor(i/256)*320+i%256+32]>=8)cat[i]=5;
  }
  this.continuousPixels=[0,0,0,0,0,0];''')
(R/'pc-app/stage1-surface-v016.js').write_text(s,encoding='utf-8')
p=R/'pc-app/index.html';p.write_text(p.read_text(encoding='utf-8').replace('stage1-continuity-v015.js','stage1-surface-v016.js').replace('0.15','0.16'),encoding='utf-8')
p=R/'pc-shell/package.json';p.write_text(p.read_text(encoding='utf-8').replace('0.15.0','0.16.0'),encoding='utf-8')
print(json.dumps(manifest,indent=2))
