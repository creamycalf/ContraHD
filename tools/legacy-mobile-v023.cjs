const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),legacy=path.join(root,'dist/ContraHD-PC-v021/resources/app/game'),mobile=path.join(root,'build-cache/mobile-v023-assets/www');
function context(){const c=vm.createContext({console});vm.runInContext('window=this;navigator={};HTMLImageElement=function(){};delete this.globalThis;delete Array.prototype.flat;delete Array.prototype.flatMap;',c);return c;}
const before=context(),after=context();let originalFailure;
try{vm.runInContext(fs.readFileSync(path.join(legacy,'playtest/vendor/jsnes.js'),'utf8'),before);}catch(error){originalFailure=error.message;}
vm.runInContext(fs.readFileSync(path.join(mobile,'pc-app/mobile-compat.js'),'utf8'),after);
for(const name of ['playtest/vendor/jsnes.js','playtest/jp-core.js'])vm.runInContext(fs.readFileSync(path.join(mobile,name),'utf8'),after);
const report={v022_missing_globalThis_reproduced:!!originalFailure&&originalFailure.includes('globalThis'),originalFailure,v023_core_loads_without_original_globalThis:vm.runInContext('typeof jsnes.NES==="function"&&typeof ContraJP.loadJapan==="function"',after),flat_polyfill_matches:vm.runInContext('JSON.stringify([1,[2,[3]]].flat(2))==="[1,2,3]"',after),flatMap_polyfill_matches:vm.runInContext('JSON.stringify([1,2].flatMap(x=>[x,x]))==="[1,1,2,2]"',after),image_decode_available:vm.runInContext('typeof HTMLImageElement.prototype.decode==="function"',after)};
report.passed=Object.entries(report).every(([key,value])=>key==='originalFailure'||value===true);if(!report.passed)throw Error(JSON.stringify(report));
fs.writeFileSync(path.join(root,'verification-v023-mobile/legacy-api-regression.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report));
