/* Local art test adapter: JSNES 2.1.0 + Contra Japan VRC2b (mapper 23).
 * This adapter only implements the VRC2b register layout used by this ROM,
 * not every VRC4 board also assigned mapper 23. */
(function (root) {
  'use strict';
  function loadJapan(nes, bytes) {
    bytes = new Uint8Array(bytes);
    const mapper = (bytes[6] >> 4) | (bytes[7] & 240);
    if (mapper !== 23 || bytes.length !== 262160) throw Error('需要已校验的日版原版 ROM');
    const bootstrap = bytes.slice();
    bootstrap[6] &= 15; bootstrap[7] &= 15;
    nes.loadROM(bootstrap);
    const m = nes.mmap;
    const baseWrite = m.write.bind(m);
    // Same bytes as the generic loader, copied in one block per bank switch.
    m.load8kRomBank = function(bank, address) {
      const at=(bank%2)*8192,rom=nes.rom.rom[Math.floor(bank/2)%nes.rom.romCount];
      nes.cpu.mem.set(rom.subarray(at,at+8192),address);
    };
    const chrBanks = new Uint8Array(8);
    for (let i = 0; i < 8; i++) chrBanks[i] = i;
    const baseToJSON = m.toJSON.bind(m), baseFromJSON = m.fromJSON.bind(m);
    const owners = new Int8Array(64).fill(-1);
    nes.ppu.entityOwners = new Int8Array(64).fill(-1);
    const cpuWrite = nes.cpu.write.bind(nes.cpu);
    // Observe the original metasprite loader, rather than guessing ownership
    // from tile numbers or proximity. $05 is its entity index (P1=0, enemies=10+).
    // The byte written to CPU RAM and every emulated bus cycle stay unchanged.
    nes.cpu.write = function(address,value) {
      if(address>=0x200&&address<0x300&&(address&3)===0) {
        owners[(address-0x200)>>2] = this.REG_PC>=0x9284&&this.REG_PC<=0x936d ? this.mem[5] : -1;
      }
      if(address===0x4014&&value===2){nes.ppu.entityOwners.set(owners);nes.ppu.presentationRevision=(nes.ppu.presentationRevision||0)+1;}
      return cpuWrite(address,value);
    };
    const ppu=nes.ppu,bgLine=ppu.renderBgScanline;
    // A cached scanline points at live CHR Tile objects. JSON alone loses
    // those identities, leaving stale pixels after a bank switch on resume.
    const ppuToJSON=ppu.toJSON.bind(ppu),ppuFromJSON=ppu.fromJSON.bind(ppu);
    ppu.toJSON=()=>({...ppuToJSON(),jpScanTileIds:ppu.scantile.map(t=>ppu.ptTile.indexOf(t))});
    ppu.fromJSON=state=>{ppuFromJSON(state);if(Array.isArray(state.jpScanTileIds))for(let i=0;i<Math.min(32,state.jpScanTileIds.length);i++){const tile=state.jpScanTileIds[i];if(Number.isInteger(tile)&&tile>=0&&tile<ppu.ptTile.length)ppu.scantile[i]=ppu.ptTile[tile];}};
    ppu.bgTileIds=new Uint8Array(256*240);
    // Presentation metadata only: fine coordinates of each original BG pixel.
    ppu.bgFineUV=new Uint8Array(256*240);
    // Read-only 32px horizontal margin recognizes original 32x32 blocks even
    // while they cross the viewport edge. Never write nametables or scroll.
    ppu.bgTileContext=new Uint8Array(320*240);
    ppu.bgAttrContext=new Uint8Array(320*240);
    ppu.bgUVContext=new Uint8Array(320*240);
    // Tile ids and attributes repeat on all eight rows of a tile, and the fine
    // coordinates only depend on the two fine-scroll values: copy whole rows.
    const uvRows=Array.from({length:64},(_,k)=>Uint8Array.from({length:320},(_,i)=>(k&56)|((i+(k&7))&7)));
    let rowScan=-9,rowHT=-1,rowH=-1,rowFH=-1,rowV=-1,rowVT=-1;
    ppu.renderBgScanline=function(target,scan){
      if(scan>=0&&scan<240&&scan-this.cntFV>=0){
        const v=this.cntV,vt=this.cntVT,fh=this.regFH,at=scan*320,line=scan*256,uv=uvRows[(this.cntFV<<3)|fh];
        this.bgUVContext.set(fh?uv.subarray(0,320-fh):uv,at);this.bgFineUV.set(uv.subarray(32,288),line);
        if(scan===rowScan+1&&rowHT===this.regHT&&rowH===this.regH&&rowFH===fh&&rowV===v&&rowVT===vt){
          this.bgTileContext.copyWithin(at,at-320,at-fh);this.bgAttrContext.copyWithin(at,at-320,at-fh);this.bgTileIds.copyWithin(line,line-256,line);
        }else{
          let ht=(this.regHT+28)%32,h=this.regH^(this.regHT<4?1:0);
          for(let i=-4;i<36;i++){
            const nt=this.nameTable[this.ntable1[v*2+h]],left=i*8-fh,from=at+Math.max(0,left+32),to=at+Math.min(320,left+40);
            this.bgTileContext.fill(nt.getTileIndex(ht,vt),from,to);this.bgAttrContext.fill(nt.getAttrib(ht,vt),from,to);
            if(++ht===32){ht=0;h^=1;}
          }
          this.bgTileIds.set(this.bgTileContext.subarray(at+32,at+288),line);
        }
        rowScan=scan;rowHT=this.regHT;rowH=this.regH;rowFH=fh;rowV=v;rowVT=vt;
      }else rowScan=-9;
      return bgLine.call(this,target,scan);
    };
    m.toJSON = () => ({...baseToJSON(), jpChrBanks: Array.from(chrBanks),jpOwners:Array.from(owners),jpDisplayedOwners:Array.from(nes.ppu.entityOwners)});
    m.fromJSON = state => { baseFromJSON(state); if(state.jpChrBanks) {chrBanks.set(state.jpChrBanks);for(let i=0;i<8;i++)m.load1kVromBank(chrBanks[i],i*1024);}owners.set(state.jpOwners||new Int8Array(64).fill(-1));nes.ppu.entityOwners.set(state.jpDisplayedOwners||new Int8Array(64).fill(-1)); };
    m.write = function (address, value) {
      if (address < 0x8000) return baseWrite(address, value);
      const bank = address & 0xf000;
      if (bank === 0x8000) this.load8kRomBank(value & 31, 0x8000);
      else if (bank === 0xa000) this.load8kRomBank(value & 31, 0xa000);
      else if (bank === 0x9000 && (address & 3) === 0) {
        const modes = [nes.rom.VERTICAL_MIRRORING, nes.rom.HORIZONTAL_MIRRORING,
          nes.rom.SINGLESCREEN_MIRRORING, nes.rom.SINGLESCREEN_MIRRORING2];
        nes.ppu.setMirroring(modes[value & 3]);
      } else if (bank >= 0xb000 && bank <= 0xe000) {
        const reg = (bank - 0xb000) / 0x1000 * 2 + ((address & 2) >> 1);
        if (address & 1) chrBanks[reg] = (chrBanks[reg] & 15) | ((value & 15) << 4);
        else chrBanks[reg] = (chrBanks[reg] & 240) | (value & 15);
        this.load1kVromBank(chrBanks[reg], reg * 1024);
        nes.ppu.presentationRevision=(nes.ppu.presentationRevision||0)+1;
      }
    };
    m.load8kRomBank(0, 0x8000); m.load8kRomBank(1, 0xa000);
    m.load8kRomBank(nes.rom.romCount * 2 - 2, 0xc000);
    m.load8kRomBank(nes.rom.romCount * 2 - 1, 0xe000);
    for (let i = 0; i < 8; i++) m.load1kVromBank(i, i * 1024);
    nes.rom.mapperType = 23;
    nes.romData = bytes;
    nes.cpu.requestIrq(nes.cpu.IRQ_RESET);
    return nes;
  }
  function isPlayerTile(tile, attr, x, y, ppu) {
    if(!ppu?.entityOwners)return false;
    for(let i=0;i<64;i++){const o=i*4,a=ppu.spriteMem;if(ppu.entityOwners[i]===0&&a[o]===y&&a[o+1]===tile&&a[o+2]===attr&&a[o+3]===x)return true;}
    return false;
  }
  function getEntity(ppu,entity=0) {
    const parts = [];
    for(let i=0; i<64; i++) {
      const o=i*4, a=ppu.spriteMem;
      if(ppu.entityOwners?.[i]===entity&&a[o]<239) parts.push({y:a[o]+1,tile:a[o+1],attr:a[o+2],x:a[o+3],oam:i});
    }
    if(parts.length < 1) return null;
    let minX=256,minY=240,maxX=0,maxY=0;
    for(const p of parts){
      const height=ppu.f_spriteSize?16:8;
      for(let dy=0;dy<height;dy++)for(let dx=0;dx<8;dx++){
        const yy=p.attr&128?height-1-dy:dy,xx=p.attr&64?7-dx:dx;
        const t=height===16?(((p.tile&1)?256:0)+(p.tile&254)+(yy>=8?1:0)):p.tile+(ppu.f_spPatternTable?256:0);
        if(ppu.ptTile[t]?.pix[(yy%8)*8+xx]){minX=Math.min(minX,p.x+dx);maxX=Math.max(maxX,p.x+dx+1);minY=Math.min(minY,p.y+dy);maxY=Math.max(maxY,p.y+dy+1);}
      }
    }
    if(maxY<=minY||maxX<=minX)return null;
    if(entity===0&&(maxX-minX>72 || maxY-minY>64)) return null;
    return {x:minX,y:minY,w:maxX-minX,h:maxY-minY,bottom:maxY,centerX:ppu.nes.cpu.mem[0x0334+entity],centerY:ppu.nes.cpu.mem[0x031a+entity],parts};
  }
  function getPlayer(ppu){return getEntity(ppu,0)}
  function poseKey(ppu,p,mirror=false){
    if(!p)return null;
    const parts=p.parts.map(s=>({tile:s.tile,attr:s.attr^(mirror?64:0),x:mirror?p.x+p.w-s.x-8:s.x-p.x,y:s.y-p.y})).sort((a,b)=>a.tile-b.tile||a.attr-b.attr||a.y-b.y||a.x-b.x);
    let hash=2166136261;
    for(const s of parts){const count=ppu.f_spriteSize?2:1,base=ppu.f_spriteSize?((s.tile&1)*256+(s.tile&254)):s.tile+(ppu.f_spPatternTable?256:0);for(let t=0;t<count;t++)for(const v of ppu.ptTile[base+t].pix)hash=Math.imul(hash^v,16777619)>>>0;}
    // Hit/palette flashes must retain their native frames until separately drawn.
    for(const palette of [...new Set(parts.map(s=>s.attr&3))].sort())for(let i=1;i<4;i++)hash=Math.imul(hash^ppu.sprPalette[palette*4+i],16777619)>>>0;
    return JSON.stringify([ppu.f_spriteSize,hash,parts]);
  }
  function shapeKey(ppu,p,mirror=false){
    if(!p)return null;
    // Palette flashes and unused OAM bits are not new animation poses.
    const parts=p.parts.map(s=>({tile:s.tile,attr:(s.attr&0xe0)^(mirror?64:0),x:mirror?p.x+p.w-s.x-8:s.x-p.x,y:s.y-p.y})).sort((a,b)=>a.tile-b.tile||a.attr-b.attr||a.y-b.y||a.x-b.x);
    let hash=2166136261;for(const s of parts){const count=ppu.f_spriteSize?2:1,base=ppu.f_spriteSize?((s.tile&1)*256+(s.tile&254)):s.tile+(ppu.f_spPatternTable?256:0);for(let t=0;t<count;t++)for(const v of ppu.ptTile[base+t].pix)hash=Math.imul(hash^v,16777619)>>>0;}
    return JSON.stringify([ppu.f_spriteSize,hash,parts]);
  }
  function installRenderFilter(nes, enabled) {
    const ppu=nes.ppu, original=ppu.renderSpritesPartially;
    ppu.renderSpritesPartially=function(start,count,priority) {
      if(!enabled()) return original.call(this,start,count,priority);
      const ram=this.scanlineSecondaryOAM, saved=[];
      const hide=new Set(),entities=this.hdEntitySet?this.hdEntitySet():new Set([0]),a=this.spriteMem;
      const indices=this.hdSpriteIndices?this.hdSpriteIndices():new Set();
      for(let i=0;i<64;i++)if(entities.has(this.entityOwners?.[i])||indices.has(i)){const o=i*4;hide.add(a[o]|a[o+1]<<8|a[o+2]<<16|a[o+3]<<24)}
      for(let scan=Math.max(0,start);scan<Math.min(240,start+count);scan++) {
        for(let i=0;i<this.scanlineSpriteCount[scan];i++) {
          const o=scan*32+i*4;
          if(hide.has(ram[o]|ram[o+1]<<8|ram[o+2]<<16|ram[o+3]<<24)) {saved.push([o,ram[o]]);ram[o]=255;}
        }
      }
      try {return original.call(this,start,count,priority);}
      finally {for(const [o,y] of saved) ram[o]=y;}
    };
  }
  function restoreState(nes,s) {
    // JSNES.reset() recreates a built-in mapper. Keep our VRC2b instance.
    // JSNES restores some arrays by reference. Keep saved states immutable.
    s=JSON.parse(JSON.stringify(s));
    nes.cpu.fromJSON(s.cpu); nes.mmap.fromJSON(s.mmap);
    nes.ppu.fromJSON(s.ppu); nes.papu.fromJSON(s.papu);
    nes.ppu.presentationRevision=(nes.ppu.presentationRevision||0)+1;
    for(const p of [1,2]) if(s.controllers?.[p]) nes.controllers[p].fromJSON(s.controllers[p]);
    nes.crashed=false;
  }
  root.ContraJP = {loadJapan,isPlayerTile,getPlayer,getEntity,poseKey,shapeKey,installRenderFilter,restoreState};
})(globalThis);
