/* Optional presentation scenery. Existing paintings supply the natural vista;
 * distant industrial/cavern silhouettes are drawn once, never game entities. */
class DistantScenery {
 constructor(){this.stage=-1;this.canvas=document.createElement('canvas');this.canvas.width=2048;this.canvas.height=1024;}
 prepare(stage,mountains,snow){
  if(this.stage===stage)return this.canvas;
  const c=this.canvas,x=c.getContext('2d'),w=c.width,h=c.height;
  const colors=stage===5?['#030a14','#203747','#162933']:stage===1?['#020c18','#193d43','#112d28']:stage===8?['#070409','#23151e','#170d17']:['#050a0d','#1b2a2c','#101d20'];
  const g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,colors[0]);g.addColorStop(.52,colors[1]);g.addColorStop(1,colors[2]);x.fillStyle=g;x.fillRect(0,0,w,h);
  if(stage===1||stage===5){
   // Only the original painting's sky/remote peaks, never its walkable rock.
   const scale=mountains.height/960,crop=70*scale,left=64*scale,span=512*scale;
   const layer=document.createElement('canvas');layer.width=w;layer.height=h;const lx=layer.getContext('2d');
   lx.drawImage(mountains,left,0,span,crop,0,0,w,300);
   lx.globalCompositeOperation='destination-in';const fade=lx.createLinearGradient(0,190,0,300);fade.addColorStop(0,'white');fade.addColorStop(1,'transparent');lx.fillStyle=fade;lx.fillRect(0,0,w,h);
   x.save();x.globalAlpha=stage===1?.8:.66;x.filter='saturate(0.55)';x.drawImage(layer,0,0);x.restore();
   if(stage===5){
    // Reuse the existing painted snow conifers, excluding their platform.
    const trees=document.createElement('canvas');trees.width=512;trees.height=220;const tx=trees.getContext('2d');
    tx.drawImage(snow,snow.width*.32,snow.height/6*.19,snow.width*.25,snow.height/6*.39,0,0,512,220);
    const pixels=tx.getImageData(0,0,512,220);for(let i=0;i<pixels.data.length;i+=4){const a=pixels.data; a[i+3]=Math.round(Math.max(0,Math.min(1,(Math.max(a[i],a[i+1],a[i+2])-28)/52))*255);}tx.putImageData(pixels,0,0);
    x.save();x.filter='blur(1.4px) saturate(0.5)';
    for(let layer=0;layer<2;layer++){x.globalAlpha=layer?.3:.2;for(let i=-1;i<6;i++)x.drawImage(trees,i*470+layer*175,350+layer*90,512,220);}x.restore();
   }
  }else if(stage===8){
   x.save();x.filter='blur(2px)';x.strokeStyle='#382532';x.lineWidth=27;
   for(let i=-1;i<14;i++){const xx=i*160;x.beginPath();x.moveTo(xx,80);x.bezierCurveTo(xx+100,300,xx-110,640,xx+30,1024);x.stroke();}
   x.restore();
  }else{
   x.save();x.filter='blur(1.5px)';
   for(let i=0;i<25;i++){const xx=i*88,top=80+(i%5)*24,ww=19+(i%3)*9;
    const shade=x.createLinearGradient(xx,0,xx+ww,0);shade.addColorStop(0,'#0a161b');shade.addColorStop(.5,'#344548');shade.addColorStop(1,'#101e23');x.fillStyle=shade;x.fillRect(xx,top,ww,h-top);
    x.strokeStyle='#26383d';x.lineWidth=8;x.beginPath();x.moveTo(xx+ww/2,top);x.bezierCurveTo(xx+ww/2,top-52,xx+70,top-52,xx+70,20);x.stroke();
   }x.restore();
  }
  // Atmospheric distance lowers contrast; no sharp ledges or moving hazards.
  const rgba=(color,a)=>'rgba('+color.match(/\w\w/g).map(v=>parseInt(v,16)).join(',')+','+a+')';
  const fog=x.createLinearGradient(0,0,0,h);fog.addColorStop(0,'rgba(6,16,25,0.09)');fog.addColorStop(.5,rgba(colors[1],.19));fog.addColorStop(1,rgba(colors[2],.63));x.fillStyle=fog;x.fillRect(0,0,w,h);
  this.stage=stage;return c;
 }
}
