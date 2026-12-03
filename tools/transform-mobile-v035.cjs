const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),base=path.join(root,'build-cache/mobile-v035-assets/www'),babel=require(path.join(root,'build-cache/babel-standalone.cjs'));
const hash=data=>crypto.createHash('sha256').update(data).digest('hex');let transformed=0;
function walk(folder){return fs.readdirSync(folder,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(folder,e.name)):[path.join(folder,e.name)]);}
const before={};
for(const file of walk(base).filter(f=>f.endsWith('.js'))){const original=fs.readFileSync(file,'utf8');before[path.relative(base,file).replaceAll('\\','/')]=hash(original);const output=babel.transform(original,{presets:[['env',{targets:{chrome:'61'},modules:false}]],sourceType:'script',compact:false,comments:true,filename:path.basename(file)}).code;fs.writeFileSync(file,output);transformed++;}
const files=walk(base).map(file=>{const bytes=fs.readFileSync(file),name=path.relative(base,file).replaceAll('\\','/');return {path:name,bytes:bytes.length,sha256:hash(bytes),pre_transform_sha256:before[name]};});
fs.writeFileSync(path.join(root,'verification-v035-mobile/asset-manifest.json'),JSON.stringify({babel:babel.version,target:'Chrome 61 syntax',transformed,files},null,2));console.log(JSON.stringify({transformed,files:files.length}));
