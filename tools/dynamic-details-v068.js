/* Actual ROM nametable/CHR frames in isolated presentation fixtures.
 * Does not manufacture gameplay wins, damage, collision or enemy timing. */
window.checkNativeStates066=async(p,s,page,origin,canvas,surface,lookup,report)=>{
 const wanted=s.stage===3&&[0,8].includes(page.index)||s.stage===5&&page.index===10||s.stage===7&&page.index===0||s.stage===8&&[0,10].includes(page.index);if(!wanted)return;
 report.dynamic??=[];
 const tiles=p.bgTileContext.slice(),attrs=p.bgAttrContext.slice(),patterns=p.ptTile.map(t=>t.pix.slice()),pal=p.imgPalette.slice();
 const reset=()=>{p.bgTileContext.set(tiles);p.bgAttrContext.set(attrs);p.ptTile.forEach((t,i)=>t.pix.set(patterns[i]));p.imgPalette=pal.slice();};
 const put=(config,id,x,y)=>{const r=lookup.get(config+'/'+id);if(!r)throw Error('Absent ROM frame '+config+'/'+id);for(let k=0;k<16;k++){const tx=x+k%4*8,ty=y+(k>>2)*8;if(tx<0||tx>=256||ty<0||ty>=240)continue;const tile=r.tiles[k],attr=(r.palette>>(((k>>2)>=2?2:0)+(k%4>=2?1:0))*2&3)*4;p.ptTile[tile].pix.set(r.patterns[k]);for(let yy=ty;yy<Math.min(240,ty+8);yy++)for(let xx=tx;xx<Math.min(256,tx+8);xx++){p.bgTileContext[yy*320+xx+32]=tile;p.bgAttrContext[yy*320+xx+32]=attr;}}};
 const render=async(name,test)=>{p.presentationRevision++;const before=JSON.stringify(nes.toJSON()),result=renderer.draw(canvas,p,s.stage-1,0,origin,false,surface,true,false),stats=structuredClone(renderer.stateStats066);const row={name,stats,passed:!!test(stats),nativeReadonly:before===JSON.stringify(nes.toJSON())};report.dynamic.push(row);await fetch('/capture-state-'+name,{method:'POST',body:result.toDataURL()});if(renderer.gl.getError())report.glErrors++;return row;};
 if(s.stage===3&&page.index===8){for(let state=0;state<3;state++){reset();put(14,103+state*2,112,32);put(14,104+state*2,112,64);await render('guardian-mouth-'+state,q=>q.guardian?.match&&q.guardian.state===state&&!q.guardian.destroyedCells.length);}reset();put(14,107,112,32);put(14,108,112,64);p.imgPalette=p.imgPalette.map(c=>c^0x005555);await render('guardian-palette-flash',q=>q.guardian?.state===2&&!q.guardian.destroyedCells.length);
  reset();for(const [id,x,y]of [[96,64,16],[96,160,16],[96,96,16],[96,128,16],[97,96,48],[98,128,48],[112,96,80],[113,128,80],[99,96,112],[100,128,112],[101,96,144],[102,128,144],[109,96,176],[110,128,176]])put(14,id,x,y);await render('guardian-native-destruction',q=>q.guardian.destroyedCells.length>=10);
 }
 if(s.stage===3&&page.index===0){for(const id of [88,89,90,91,92]){reset();put(2,id,96,128);await render('waterfall-turret-'+id,q=>q.waterfallMachines?.some(c=>id>=91?[91,92].includes(c.id):c.id===id));}}
 if(s.stage===5){for(const [id,angle]of [[96,0],[99,Math.PI/8],[100,Math.PI/4]]){reset();put(4,id,0,112);await render('truck-aim-'+id,q=>q.truck?.nativeTemplate===id&&Math.abs(q.truck.angle-angle)<.0001);}reset();put(4,100,0,112);p.imgPalette=p.imgPalette.map((c,i)=>i%4?0x145ddd:c);await render('truck-orange-palette',q=>q.truck?.nativeTemplate===100);}
 if(s.stage===7){reset();for(const [id,x,y]of [[108,64,176],[110,64,16],[114,64,80],[115,64,144]])put(6,id,x,y);await render('spike-destroyed-floor-and-shaft',q=>[108,110,114,115].every(id=>q.spikeRestorations.some(c=>c.id===id)));}
 if(s.stage===8&&page.index===0){for(const id of [73,74]){reset();put(7,id,64,48);await render('wall-mouth-'+id,q=>q.wallMouths.some(c=>c.id===id)&&renderer.liveOverlays066.every(c=>!!c.image));}}
 if(s.stage===8&&page.index===10){
  for(const [name,phase]of [['relaxed',[0,0,0,0]],['contracted',[1,1,1,1]],['native-half-update',[1,1,0,0]],['destroyed',[2,2,2,2]]]){reset();for(let q=0;q<4;q++)put(17,[[78,82,86],[77,81,85],[80,84,88],[79,83,87]][q][phase[q]],160+q%2*32,80+(q>>1)*32);await render('heart-'+name,r=>r.heart?.quadrants.every((n,i)=>n===phase[i]));}
  for(const id of [105,106,107,109,110,111]){reset();put(17,id,160,id<109?48:176);await render('heart-spawner-'+id,q=>q.wallMouths.some(c=>c.id===id)&&renderer.liveOverlays066.every(c=>!!c.image));}
  reset();put(17,108,160,48);put(17,112,160,176);await render('heart-spawners-destroyed',q=>q.wallDestroyed.some(c=>c.id===108)&&q.wallDestroyed.some(c=>c.id===112));
 }
 reset();p.presentationRevision++;
};
