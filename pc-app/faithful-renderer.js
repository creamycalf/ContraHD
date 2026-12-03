/* Detail from an ORIGINAL-screen redraw. Original pixels, tile IDs, fine scroll
 * and sprite occlusion stay authoritative. No generated geometry or actors. */
class MaterialRenderer {
 constructor(){this.canvas=document.createElement('canvas');this.canvas.width=1024;this.canvas.height=960;this.gl=this.canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});this.meta=new Uint8Array(256*240*4);this.ready=false}
 async init(){
  if(!this.gl)return;const gl=this.gl;
  const [map,painted,reference]=await Promise.all([fetch('../art/v009-faithful/reference/stage1-tiles.json').then(r=>r.json()),this.load('../art/v009-faithful/jungle-source-redraw-v009.png'),this.load('../art/v009-faithful/reference/stage1-opening-original.png')]);
  const atlas=document.createElement('canvas');atlas.width=atlas.height=1024;const ax=atlas.getContext('2d');
  const native=document.createElement('canvas');native.width=256;native.height=240;const nx=native.getContext('2d',{willReadFrequently:true});nx.drawImage(reference,0,0,256,240);const pixels=nx.getImageData(0,0,256,240).data;
  this.accepted=new Set();this.palette=new Map();this.samples=[];this.referencePatterns=map.patterns;
  for(let y=32;y<225;y++)for(let x=8;x<241;x++){
   const i=y*256+x,id=map.tiles[i];if(map.uv[i]!==0||this.accepted.has(id)||id<2)continue;
   let complete=true;for(let v=0;v<8;v++)for(let u=0;u<8;u++)if(map.tiles[(y+v)*256+x+u]!==id||map.uv[(y+v)*256+x+u]!==v*8+u)complete=false;
   if(!complete)continue;this.accepted.add(id);const colors=new Set();for(let v=0;v<8;v++)for(let u=0;u<8;u++){const j=((y+v)*256+x+u)*4;colors.add(pixels[j]|pixels[j+1]<<8|pixels[j+2]<<16)}this.palette.set(id,colors);
   ax.drawImage(painted,x/256*painted.width,y/240*painted.height,8/256*painted.width,8/240*painted.height,(id%16)*64,Math.floor(id/16)*64,64,64);this.samples.push({id,x,y});
  }
  const vs='attribute vec2 p;varying vec2 uv;void main(){uv=(p+1.)*.5;gl_Position=vec4(p.x,-p.y,0.,1.);}';
  const fs=`precision highp float;varying vec2 uv;uniform sampler2D original,metadata,atlas,paintedWater;uniform float stage,time,effects,terrainHD,actorsHD;uniform vec2 scroll;
  vec3 pixel(vec2 p){return texture2D(original,(clamp(p,vec2(0.),vec2(255.,239.))+.5)/vec2(256.,240.)).rgb;}
  bool eq(vec3 a,vec3 b){return distance(a,b)<.025;}
  vec3 upscale(vec2 p){vec2 q=floor(p),f=fract(p);vec3 c=pixel(q),n=pixel(q+vec2(0.,-1.)),s=pixel(q+vec2(0.,1.)),w=pixel(q+vec2(-1.,0.)),e=pixel(q+vec2(1.,0.));
   if(!eq(n,s)&&!eq(w,e)){vec3 a=f.y<.5?n:s,b=f.x<.5?w:e;float corner=(f.x<.5?f.x:1.-f.x)+(f.y<.5?f.y:1.-f.y);if(eq(a,b)&&corner<.48)return a;}return c;}
  void main(){vec2 p=uv*vec2(256.,240.),q=floor(p),grid=(q+.5)/vec2(256.,240.);vec3 c=pixel(q);vec4 m=texture2D(metadata,grid);bool sprite=m.a>.9;vec3 result=(sprite?actorsHD:terrainHD)>.5?upscale(p):c;
   if(stage<.5&&terrainHD>.5&&!sprite&&m.a>.2&&m.a<.8){float id=floor(m.r*255.+.5);vec2 fine=floor(m.gb*255.+.5),f=fract(p),local=fine+f;if(id>=64.&&effects>.5&&c.g>c.r*1.3)local.x+=sin(p.x*.08+time*1.5)*sin(local.x*3.14159/8.)*.18;vec2 tc=(vec2(mod(id,16.),floor(id/16.))+clamp(local,vec2(.03),vec2(7.97))/8.)/16.;vec3 detail=texture2D(atlas,tc).rgb;float lum=dot(detail,vec3(.299,.587,.114));
    // Retain native colour regions even where a generated facet is misplaced.
    if(id>=64.)result=detail;
    else if(c.g>c.r*1.3&&c.g>c.b*1.5){result=mix(detail,vec3(lum*.28,lum*1.15,lum*.07),.7);if(effects>.5)result*=1.+sin(p.x*.08+time*1.4)*.025;}
    else if(c.r+c.g+c.b<.07)result=upscale(p);
    else result=mix(detail,c*(.72+lum*.55),.18);
   }
   // Sample a continuous water band instead of repeating individual 8px tiles.
   if(stage<.5&&terrainHD>.5&&!sprite&&c.b>c.r*2.&&c.b>c.g*1.6&&q.y>100.){vec2 wuv=vec2(.04+abs(mod((p.x+scroll.x)/64.+time*.012*effects,2.)-1.)*.045,.63+abs(mod((p.y+time*effects*3.)/100.,2.)-1.)*.31);result=mix(vec3(.01,.15,.7),texture2D(paintedWater,wuv).rgb,.45);}
   // Animate glints inside native river pixels; banks never move.
   if(terrainHD>.5&&effects>.5&&!sprite&&c.b>c.r*2.&&c.b>c.g*1.6&&q.y>100.)result+=vec3(.01,.035,.045)*pow(max(0.,sin(p.y*2.+p.x*.08-time*2.)),12.);
   gl_FragColor=vec4(clamp(result,0.,1.),1.);
  }`;
  const compile=(type,src)=>{const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
  this.program=gl.createProgram();gl.attachShader(this.program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(this.program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(this.program);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));gl.useProgram(this.program);
  const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(this.program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
  this.textures=[];for(let i=0;i<3;i++){const t=gl.createTexture();this.textures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i===2?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,i===2?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(this.program,['original','metadata','atlas'][i]),i)}
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
  const water=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,water);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,painted);gl.uniform1i(gl.getUniformLocation(this.program,'paintedWater'),3);this.ready=true;
 }
 async load(src){const image=new Image();image.src=src;await image.decode();return image}
 draw(raw,ppu,stage,time,scroll,effects,surface,terrainHD=true,actorsHD=true){
  if(!this.ready)return raw;const gl=this.gl;gl.useProgram(this.program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.textures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,raw);
  const valid=new Set();if(stage===0)for(const id of this.accepted){let hash=2166136261;for(const v of ppu.ptTile[id+(ppu.f_bgPatternTable?256:0)].pix)hash=Math.imul(hash^v,16777619)>>>0;if(hash===this.referencePatterns[id])valid.add(id);}
  for(let i=0;i<256*240;i++){const id=ppu.bgTileIds[i],fine=ppu.bgFineUV[i],j=i*4,sprite=(ppu.pixrendered[i]&255)<65;this.meta[j]=id;this.meta[j+1]=fine&7;this.meta[j+2]=fine>>3;this.meta[j+3]=sprite?255:valid.has(id)&&i>=8192&&this.palette.get(id).has(ppu.buffer[i])?128:0;}
  gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.textures[1]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,240,0,gl.RGBA,gl.UNSIGNED_BYTE,this.meta);
  gl.uniform2f(gl.getUniformLocation(this.program,'scroll'),scroll.x,scroll.y);for(const [name,value]of Object.entries({stage,time,effects:effects?1:0,terrainHD:terrainHD?1:0,actorsHD:actorsHD?1:0}))gl.uniform1f(gl.getUniformLocation(this.program,name),value);gl.drawArrays(gl.TRIANGLES,0,6);return this.canvas;
 }
}
