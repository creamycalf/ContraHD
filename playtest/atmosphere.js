/* Environment presentation only. Never reads/writes game RAM or input. */
(function(root){
  'use strict';
  const W=1024,H=960;
  const surface=()=>Object.assign(document.createElement('canvas'),{width:W,height:H});
  const waterLayer=surface(),skyLayer=surface(),glintLayer=surface();
  const waterCtx=waterLayer.getContext('2d'),skyCtx=skyLayer.getContext('2d'),glintCtx=glintLayer.getContext('2d');
  function prepare(image){
    const width=Math.min(1536,image.width),height=Math.round(image.height*width/image.width);
    const sample=document.createElement('canvas');sample.width=width;sample.height=height;
    const sc=sample.getContext('2d',{willReadFrequently:true});sc.drawImage(image,0,0,width,height);
    const source=sc.getImageData(0,0,width,height).data;
    const waterBits=new Uint8Array(width*height), skyBits=new Uint8Array(width*height);
    let waterPixels=0,skyPixels=0;
    for(let y=0;y<height;y++)for(let x=0;x<width;x++){
      const i=y*width+x,o=i*4,r=source[o],g=source[o+1],b=source[o+2];
      if(y>height*.43&&b>35&&b>r*1.3+5&&b>g*1.04)waterBits[i]=1;
      if(y<height*.33&&r<90&&g<125&&b>r*1.13+3&&b>g*1.025)skyBits[i]=1;
    }
    const masks={};
    for(const name of ['water','sky','foam']){
      const c=document.createElement('canvas');c.width=width;c.height=height;
      const cx=c.getContext('2d'),pixels=cx.createImageData(width,height);
      for(let y=0;y<height;y++)for(let x=0;x<width;x++){
        const i=y*width+x,o=i*4;let alpha=0;
        if(name==='water'&&waterBits[i]&&x>3&&x<width-4&&y>2&&y<height-3){
          // Keep the shoreline fixed; distort only the interior water pixels.
          if(waterBits[i-3]&&waterBits[i+3]&&waterBits[i-width*2]&&waterBits[i+width*2]){alpha=255;waterPixels++;}
        }
        if(name==='sky'&&skyBits[i]){alpha=Math.round(255*Math.min(1,(height*.33-y)/(height*.05)));skyPixels++;}
        if(name==='foam'&&y>height*.46){
          const r=source[o],g=source[o+1],b=source[o+2];
          if(b>150&&g>125&&r>80&&b>r*1.08&&b>=g*.98){
            let touchesWater=false;
            for(const d of [-width*2,width*2,-2,2])if(i+d>=0&&i+d<waterBits.length&&waterBits[i+d])touchesWater=true;
            if(touchesWater)alpha=190;
          }
        }
        pixels.data[o]=pixels.data[o+1]=pixels.data[o+2]=255;pixels.data[o+3]=alpha;
      }
      cx.putImageData(pixels,0,0);masks[name]=c;
    }
    return {...masks,waterPixels,skyPixels};
  }
  const fract=x=>x-Math.floor(x),random=n=>fract(Math.sin(n*127.1+19.7)*43758.5453);
  function clipLayer(context,mask){context.globalCompositeOperation='destination-in';context.drawImage(mask,0,0,W,H);context.globalCompositeOperation='source-over';}
  function paint(ctx,base,masks,time,scrollX){
    waterCtx.clearRect(0,0,W,H);
    for(let y=Math.floor(H*.43);y<H;y+=4){
      const depth=(y/H-.43)/.57;
      const dx=Math.sin(y*.047-time*2.1)*1.2+Math.sin(y*.021+time*1.2)*.7;
      const dy=Math.sin(y*.032-time*1.7)*.45*depth;
      const sy=Math.max(0,Math.min(H-4,y+dy));
      waterCtx.drawImage(base,0,sy,W,4,dx,y,W,4);
    }
    clipLayer(waterCtx,masks.water);
    ctx.drawImage(waterLayer,0,0);

    glintCtx.clearRect(0,0,W,H);
    glintCtx.lineCap='round';
    const reflectionX=105-scrollX*.12;
    for(let i=0;i<150;i++){
      const y=H*.48+random(i+31)*H*.52;
      const x=(random(i)*W+time*(9+random(i+4)*10)+scrollX*.15)%(W+80)-40;
      const pulse=Math.pow(.5+.5*Math.sin(time*(1+random(i+8)*1.2)+i*2.3),3);
      const reflected=Math.max(0,1-Math.abs(x-reflectionX)/380);
      glintCtx.strokeStyle=`rgba(154,219,250,${(.035+pulse*.17)*(0.35+reflected*.65)})`;
      glintCtx.lineWidth=.7+random(i+9)*1.4;
      const len=5+random(i+13)*30;
      glintCtx.beginPath();glintCtx.moveTo(x,y);glintCtx.quadraticCurveTo(x+len/2,y-1.1,x+len,y+.25);glintCtx.stroke();
    }
    clipLayer(glintCtx,masks.water);
    ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(glintLayer,0,0);
    ctx.globalAlpha=.12+.08*Math.sin(time*2.1);ctx.drawImage(masks.foam,0,0,W,H);ctx.restore();

    skyCtx.clearRect(0,0,W,H);
    const moonX=105-scrollX*.12,moonY=76;
    const glow=skyCtx.createRadialGradient(moonX,moonY,8,moonX,moonY,265);
    glow.addColorStop(0,'rgba(151,189,239,.19)');glow.addColorStop(.3,'rgba(101,146,209,.095)');glow.addColorStop(1,'rgba(69,110,170,0)');
    skyCtx.fillStyle=glow;skyCtx.fillRect(0,0,W,H*.4);
    // Thin drifting light veils, clipped to the dark sky rather than the terrain.
    for(let i=0;i<7;i++){
      const x=(i*239+time*(3+i*.5)-scrollX*.16+W*2)%(W+450)-220;
      const y=35+i*23+Math.sin(time*.15+i)*8;
      skyCtx.save();skyCtx.translate(x,y);skyCtx.scale(5,1);
      const mist=skyCtx.createRadialGradient(0,0,0,0,0,54);
      mist.addColorStop(0,'rgba(156,183,217,.065)');mist.addColorStop(1,'rgba(123,157,200,0)');
      skyCtx.fillStyle=mist;skyCtx.fillRect(-54,-54,108,108);skyCtx.restore();
    }
    for(let i=0;i<36;i++){
      const x=random(i+600)*W-scrollX*.1,y=15+random(i+800)*210;
      skyCtx.fillStyle=`rgba(202,226,248,${.1+.3*Math.pow(.5+.5*Math.sin(time*.8+i*4),4)})`;
      skyCtx.fillRect(x,y,1.2,1.2);
    }
    clipLayer(skyCtx,masks.sky);
    ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(skyLayer,0,0);ctx.restore();
  }
  root.StageAtmosphere={prepare,paint};
})(globalThis);
