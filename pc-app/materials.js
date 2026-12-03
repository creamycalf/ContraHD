/* Generated material fills are clipped to the ORIGINAL background pixels.
 * Actors, HUD, scrolling and destruction still come from the original PPU. */
class MaterialRenderer{
 constructor(){this.canvas=document.createElement('canvas');this.canvas.width=1024;this.canvas.height=960;this.gl=this.canvas.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:true});this.bg=new Uint32Array(256*240);this.ready=false}
 async init(){if(!this.gl)return;const gl=this.gl;const vs=`attribute vec2 p;varying vec2 uv;void main(){uv=(p+1.0)*.5;gl_Position=vec4(p.x,-p.y,0.,1.);}`;
 const fs=`precision highp float;varying vec2 uv;uniform sampler2D original,background,atlas,forest;uniform float stage,time,effects;uniform vec2 scroll;
 vec3 material(float cell,vec2 p){vec2 tile=vec2(mod(cell,4.),floor(cell/4.));vec2 repeat=abs(mod(p/80.,2.)-1.);return texture2D(atlas,(tile+.008+repeat*.984)/4.).rgb;}
 void main(){vec2 grid=(floor(uv*vec2(256.,240.))+.5)/vec2(256.,240.);vec3 c=texture2D(original,grid).rgb,b=c;float y=uv.y*240.;float tile=floor(texture2D(background,grid).r*255.+.5);if((y<32.&&!(stage<.5&&tile>=64.&&tile<=98.))||y>232.||uv.x<.03125||uv.x>.96875||texture2D(background,grid).a<.5){gl_FragColor=vec4(c,1.);return;}float hi=max(b.r,max(b.g,b.b)),lo=min(b.r,min(b.g,b.b));vec2 world=uv*vec2(256.,240.)+scroll;float m=4.;bool water=false;bool sky=false;
 if(stage<.5||abs(stage-2.)<.5){if(hi<.07){m=15.;sky=true;}else if(b.g>b.r*1.25&&b.g>b.b*1.15){m=0.;}else if(b.b>b.r*1.5&&b.b>b.g*1.3){m=2.;water=true;}else if(b.r>.4&&b.g>.25&&b.b<.25){m=1.;}else if(hi>.7&&hi-lo<.2){m=9.;}else m=3.;}
 else if(abs(stage-4.)<.5){if(hi<.07){m=15.;sky=true;}else if(hi>.55&&b.b>b.r*.85)m=8.;else m=9.;}
 else if(stage>6.5){if(b.r>b.g*1.8&&b.r>b.b*.7)m=13.;else if(b.b>b.g*1.7)m=12.;else if(hi>.6&&b.r>b.b)m=14.;else m=12.;}
 else {if(hi<.07){gl_FragColor=vec4(mix(c,vec3(.015,.026,.038),.7),1.);return;}if(b.r>b.g*1.6&&b.r>b.b*1.3)m=10.;else if(b.r>.45&&b.g>.25&&b.b<.25)m=6.;else if(b.b>b.r*1.4)m=4.;else if(b.g>b.r*1.2)m=11.;else m=5.;}
 if(stage<.5){if(tile>=6.&&tile<=63.&&!(tile>=50.&&tile<=53.)){m=1.;sky=false;water=false;}if((tile>=2.&&tile<=5.)||(tile>=50.&&tile<=53.)){m=0.;sky=false;water=false;}if(tile>=193.&&tile<=250.&&b.g>b.r*1.1&&b.g>b.b*1.05)m=3.;}
 bool foliage=(stage<.5||abs(stage-2.)<.5)&&(m<.5||abs(m-3.)<.1);
 if(foliage){float bend=sin(world.x*.1+time*1.7)+.4*sin(world.x*.23+time*2.4);world.x+=bend*effects*.8;world.y+=cos(world.x*.07+time*1.3)*effects*.35;}
 if(water){world.x+=(sin(world.y*.3+time*2.)*1.5+time*2.)*effects;if(abs(stage-2.)<.5)world.y-=time*15.*effects;else world.y+=sin(world.x*.08+time*1.4)*effects;}
 vec3 tex=material(m,world);float lum=dot(b,vec3(.299,.587,.114));vec3 target=tex*(.5+lum*.65);vec3 result=mix(b,target,.68);if(stage<.5&&m<1.5){float strength=m<.5?.82:.9;result=mix(b,tex*(.7+lum*.3),strength);}
 if(stage<.5&&abs(m-3.)<.1)result=mix(b,tex*.8,.9);
 if(sky){vec2 skyuv=vec2(uv.x+scroll.x/1400.+sin(time*.04)*effects*.015,uv.y*.75);result=material(15.,skyuv*160.)*vec3(.24,.32,.43);float ray=pow(max(0.,sin((uv.x+uv.y*.6)*4.+time*.06)),10.);result+=vec3(.02,.035,.055)*ray*effects;}
 if(stage<.5){
  vec4 semantic=texture2D(background,grid);float collision=floor(semantic.g*3.+.5),edge=semantic.b;
  bool grass=(tile>=2.&&tile<=5.)||(tile>=50.&&tile<=53.);float groundTop=(floor(semantic.a*255.+.5)-128.)*2.;bool terrain=tile>=2.&&tile<=63.&&(y>=groundTop-12.||grass);
  bool river=collision==2.&&b.b>b.r*1.15;
  if(!terrain&&!river&&(tile<64.||tile>=193.||(tile>=64.&&tile<=98.))){
   vec2 fuv=vec2(abs(mod(uv.x*.64+scroll.x/1800.,2.)-1.),clamp((uv.y-.12)/.84,0.,1.));
   float crown=smoothstep(.12,.8,fuv.y);float wind=(sin(fuv.x*15.+time*1.4)+.35*sin(fuv.x*37.+time*2.1))*effects;
   fuv.x+=wind*.004*crown;fuv.y+=sin(fuv.x*24.+time*1.8)*.0025*crown*effects;
   vec3 painted=texture2D(forest,fuv).rgb;float grey=dot(painted,vec3(.299,.587,.114));
   result=mix(vec3(grey),painted,.66)*vec3(.42,.53,.56);
   result*=1.+sin(fuv.x*18.+fuv.y*12.+time*.8)*.025*effects;
  }else if(terrain){
   float grain=dot(tex,vec3(.299,.587,.114));
   result=grass?vec3(.46,.37,.20)*(.77+grain*.62):vec3(.37,.29,.20)*(.65+grain*.85);
   result=mix(result,b,grass?.08:.12);
  }
  if(terrain&&edge>.8)result=vec3(.78,.64,.37)+tex*.075;
  else if(terrain&&edge>.5)result=vec3(.41,.30,.15)+tex*.08;
  else if(terrain&&edge>.2)result*=.53;
 }
 if(water)result+=vec3(.025,.04,.055)*pow(max(0.,sin(world.y*2.8+world.x*.09+time*3.)),8.)*effects;
 if(foliage)result*=1.+sin(world.x*.06+world.y*.08+time*1.8)*effects*.065;
 if(stage>6.5)result*=1.+sin(world.x*.025+world.y*.018+time*1.2)*effects*.045;
 if(abs(stage-5.)<.5&&m>9.5&&m<10.5)result+=vec3(.08,.018,.002)*(sin(time*4.+world.x*.04)*.5+.5)*effects;
 gl_FragColor=vec4(clamp(result,0.,1.),1.);}`;
 const compile=(type,text)=>{const s=gl.createShader(type);gl.shaderSource(s,text);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s};
 this.program=gl.createProgram();gl.attachShader(this.program,compile(gl.VERTEX_SHADER,vs));gl.attachShader(this.program,compile(gl.FRAGMENT_SHADER,fs));gl.linkProgram(this.program);if(!gl.getProgramParameter(this.program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(this.program));gl.useProgram(this.program);
 const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,-1,1,1,-1,1,1]),gl.STATIC_DRAW);const loc=gl.getAttribLocation(this.program,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
 this.textures=[];for(let i=0;i<3;i++){const t=gl.createTexture();this.textures.push(t);gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,i===2?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,i===2?gl.LINEAR:gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.uniform1i(gl.getUniformLocation(this.program,['original','background','atlas'][i]),i)}
 const im=new Image();im.src='../art/v005-campaign/material-atlas-v005.png';await im.decode();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im);
 const painted=new Image();painted.src='../art/v008-feedback/jungle-backdrop-v008.png';await painted.decode();const ft=gl.createTexture();gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,ft);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,painted);gl.uniform1i(gl.getUniformLocation(this.program,'forest'),3);this.ready=true;}
 draw(raw,ppu,stage,time,scroll,effects,surface){if(!this.ready)return raw;const gl=this.gl;gl.useProgram(this.program);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,this.textures[0]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,raw);for(let i=0;i<this.bg.length;i++)this.bg[i]=((ppu.pixrendered[i]&255)<65?0:((128+Math.min(120,Math.floor((surface?.tops[i%256]??240)/2)))<<24))|(ppu.bgTileIds?.[i]||0)|((surface?.codes[i]||0)*85<<8)|((surface?.edges[i]||0)<<16);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,this.textures[1]);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,240,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(this.bg.buffer));gl.uniform1f(gl.getUniformLocation(this.program,'stage'),stage);gl.uniform1f(gl.getUniformLocation(this.program,'time'),time);gl.uniform1f(gl.getUniformLocation(this.program,'effects'),effects?1:0);gl.uniform2f(gl.getUniformLocation(this.program,'scroll'),scroll.x,scroll.y);gl.drawArrays(gl.TRIANGLES,0,6);return this.canvas;}
}
