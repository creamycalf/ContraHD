/* Exact original JP 4x4 tile recipes choose HD art, including background guns.
 * Nametables, CHR, scroll, collision and CPU state are never changed. */
class MaterialRenderer {
 constructor(){this.canvas=document.createElement('canvas');this.canvas.width=1024;this.canvas.height=960;this.gl=this.canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});this.meta=new Uint8Array(256*240*4);this.ready=false;this.samples=[];this.blocksDrawn=[]}
 async load(src){const im=new Image();im.src=src;await im.decode();return im}
 async init(){
  if(!this.gl)return;const gl=this.gl,base='../art/v010-complete/';
  const [pages,source,water]=await Promise.all([fetch(base+'reference/block-pages.json').then(r=>r.json()),fetch(base+'reference/blocks.json').then(r=>r.json()),this.load(base+'water.png')]);
  const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=4096;this.atlas=atlas;const ax=atlas.getContext('2d');this.recipes=new Map();this.patterns=source.patterns;
  const images=await Promise.all(pages.map(p=>this.load(base+p.name+'.png')));let index=0;
  for(let j=0;j<pages.length;j++){const page=pages[j],im=images[j];for(const r of page.records){const slot=index++,x=r.cell%4,y=Math.floor(r.cell/4),padding=page.padding;
    ax.drawImage(im,(x+padding)*im.width/4,(y+padding)*im.height/4,(1-padding*2)*im.width/4,(1-padding*2)*im.height/4,(slot%8)*256,Math.floor(slot/8)*256,256,256);
    const record={...r,slot,kind:r.id>=8&&r.id<=0x18||[0x1f,0x39].includes(r.id)?4:page.name==='forest'&&r.id!==0x52&&r.id<0x30?2:page.name.includes('guns')?3:1,page:page.name};
    const list=this.recipes.get(r.tiles[0])||[];list.push(record);this.recipes.set(r.tiles[0],list);this.samples.push({id:r.id,slot,page:page.name});
  }}
  const vs='attribute vec2 p;varying vec2 uv;void main(){uv=(p+1.)*.5;gl_Position=vec4(p.x,-p.y,0.,1.);}';
  const fs=`precision highp float;varying vec2 uv;uniform sampler2D original,metadata,atlas,paintedWater,sourceColors,tileAtlas,tileColors;uniform float stage,time,effects,terrainHD,actorsHD,campaign;uniform vec2 scroll,atlasGrid;
   vec3 pixel(vec2 p){return texture2D(original,(clamp(p,vec2(0.),vec2(255.,239.))+.5)/vec2(256.,240.)).rgb;}
   bool eq(vec3 a,vec3 b){return distance(a,b)<.025;}
   vec3 upscale(vec2 p){vec2 q=floor(p),f=fract(p);vec3 c=pixel(q),n=pixel(q+vec2(0.,-1.)),s=pixel(q+vec2(0.,1.)),w=pixel(q+vec2(-1.,0.)),e=pixel(q+vec2(1.,0.));if(!eq(n,s)&&!eq(w,e)){vec3 a=f.y<.5?n:s,b=f.x<.5?w:e;float corner=(f.x<.5?f.x:1.-f.x)+(f.y<.5?f.y:1.-f.y);if(eq(a,b)&&corner<.48)return a;}return c;}
   void main(){vec2 p=uv*vec2(256.,240.),q=floor(p);vec3 c=pixel(q);vec4 m=texture2D(metadata,(q+.5)/vec2(256.,240.));bool sprite=m.a>.9;vec3 result=(sprite?actorsHD:terrainHD)>.5?upscale(p):c;
    if(terrainHD>.5&&!sprite&&m.r>.001){float id=floor(m.r*255.+.5)-1.;vec2 local=floor(m.gb*255.+.5)+fract(p);float flags=floor(m.a*255.+.5),kind=mod(flags,8.);
     if(kind==2.&&effects>.5){float envelope=sin(local.x*3.14159265/32.);float leaves=clamp((c.g-c.r)*6.,0.,1.);local.x+=sin((p.x+scroll.x)*.045+time*1.65)*envelope*leaves*1.15;local.y+=sin(p.x*.04+time*1.2)*envelope*leaves*.35;}
     vec3 ref;vec2 cell=vec2(mod(id,atlasGrid.x),floor(id/atlasGrid.x));
     if(campaign>.5&&kind>=5.){id+=(floor(flags/8.)-1.)*255.;cell=vec2(mod(id,32.),floor(id/32.));result=texture2D(tileAtlas,(cell+clamp(local,vec2(.04),vec2(7.96))/8.)/32.).rgb;ref=texture2D(tileColors,(cell+(floor(m.gb*255.+.5)+.5)/8.)/32.).rgb;}
     else {vec2 tc=(cell+clamp(local,vec2(.04),vec2(31.96))/32.)/atlasGrid;result=texture2D(atlas,tc).rgb;ref=texture2D(sourceColors,(cell+(floor(m.gb*255.+.5)+.5)/32.)/atlasGrid).rgb;}
     if(campaign>.5&&distance(ref,c)>.05){result=clamp(c+(result-ref)*.7,0.,1.);if(max(c.r,max(c.g,c.b))<.005&&max(ref.r,max(ref.g,ref.b))>.02)result=vec3(0.);}
    }
    // Only native river pixels move. Original banks stay at the same pixels.
    if(stage<.5&&terrainHD>.5&&!sprite&&(mod(floor(m.a*255.+.5),8.)==4.||mod(floor(m.a*255.+.5),8.)==6.)&&c.b>c.r*2.&&c.b>c.g*1.6&&q.y>100.){vec2 wuv=fract(vec2((p.x+scroll.x)/160.-time*.075*effects,p.y/60.+time*.027*effects));result=texture2D(paintedWater,wuv).rgb;}
    gl_FragColor=vec4(clamp(result,0.,1.),1.);
   }`;
  const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};this.program=gl.createProgram();gl.attachShader(this.program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(this.program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(this.program);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));gl.useProgram(this.program);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(this.program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  this.textures=[];for(let i=0;i<4;i++){const t=gl.createTexture();this.textures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i>=2?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,i>=2?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(this.program,['original','metadata','atlas','paintedWater'][i]),i);if(i>=2)gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,i===2?atlas:water);}
  gl.uniform2f(gl.getUniformLocation(this.program,'atlasGrid'),8,16);this.ready=true;
 }
 metadata(ppu,stage){
  this.meta.fill(0);this.blocksDrawn=[];const tile=ppu.bgTileContext,attr=ppu.bgAttrContext,uv=ppu.bgUVContext;
  if(stage===0&&tile){const base=ppu.f_bgPatternTable?256:0,valid=new Set();for(let id=0;id<256;id++){let hash=2166136261;for(const v of ppu.ptTile[base+id].pix)hash=Math.imul(hash^v,16777619)>>>0;if(hash===this.patterns[id])valid.add(id);}
   for(let y=0;y<=208;y++)for(let x=-31;x<256;x++){const origin=y*320+x+32;if(uv[origin]!==0)continue;const candidates=this.recipes.get(tile[origin]);if(!candidates)continue;
    for(const r of candidates){let matches=true;for(let row=0;row<4&&matches;row++)for(let col=0;col<4;col++){const j=(y+row*8)*320+x+32+col*8,id=r.tiles[row*4+col],pal=(r.palette>>(((row>=2?2:0)+(col>=2?1:0))*2))&3;if(tile[j]!==id||attr[j]!==pal*4||!valid.has(id)){matches=false;break;}}
     if(!matches)continue;this.blocksDrawn.push({id:r.id,page:r.page,x,y,slot:r.slot});for(let v=0;v<32;v++)for(let u=Math.max(0,-x);u<Math.min(32,256-x);u++){const i=((y+v)*256+x+u)*4;this.meta[i]=r.slot+1;this.meta[i+1]=u;this.meta[i+2]=v;this.meta[i+3]=r.kind;}break;
    }
   }
  }
  let hdPixels=0;for(let i=0;i<256*240;i++){if((ppu.pixrendered[i]&255)<65)this.meta[i*4+3]=255;else {if(stage===0&&attr&&attr[Math.floor(i/256)*320+i%256+32]===12)this.meta[i*4+3]=4;if(this.meta[i*4])hdPixels++;}}this.hdPixels=hdPixels;
 }
 draw(raw,ppu,stage,time,scroll,effects,surface,terrainHD=true,actorsHD=true){if(!this.ready)return raw;const gl=this.gl;gl.useProgram(this.program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.textures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,raw);this.metadata(ppu,stage);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.textures[1]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,240,0,gl.RGBA,gl.UNSIGNED_BYTE,this.meta);gl.uniform2f(gl.getUniformLocation(this.program,'scroll'),scroll.x,scroll.y);for(const [name,value]of Object.entries({stage,time,effects:effects?1:0,terrainHD:terrainHD?1:0,actorsHD:actorsHD?1:0}))gl.uniform1f(gl.getUniformLocation(this.program,name),value);gl.drawArrays(gl.TRIANGLES,0,6);return this.canvas;}
}
