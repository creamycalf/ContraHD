/* Read-only capture of the original JP background CHR animation resources.
 * No gameplay assertions, forced enemy states or acceptance tests. */
const fs=require('node:fs'),path=require('node:path'),jsnes=require('../playtest/vendor/jsnes.js');require('../playtest/jp-core.js');
const root=path.resolve(__dirname,'..'),ref=path.join(root,'art/v011-campaign/reference'),rom=fs.readFileSync(path.resolve(root,'../contra80s/local-roms/Contra-Japan-source.nes')),stages=[];
for(let stage=1;stage<=8;stage++){
 const n=new jsnes.NES({emulateSound:false,onFrame:()=>{}});ContraJP.loadJapan(n,rom);ContraJP.restoreState(n,JSON.parse(fs.readFileSync(path.join(__dirname,`stage-${stage}.json`),'utf8')));const configs=new Map();
 for(let f=0;f<512;f++){n.frame();const banks=n.mmap.toJSON().jpChrBanks,key=banks.slice(4).join(',');if(!configs.has(key))configs.set(key,banks)}
 stages.push({stage,configs:[...configs.values()]});
}
fs.writeFileSync(path.join(ref,'animated-chr-configs.json'),JSON.stringify(stages,null,2));console.log(JSON.stringify(stages));
