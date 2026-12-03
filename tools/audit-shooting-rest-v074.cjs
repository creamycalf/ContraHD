const {spawnSync}=require('node:child_process'),fs=require('node:fs'),path=require('node:path'),R=path.resolve(__dirname,'..');
for(const stage of [2,3,4,5,7,8]){
 const out=fs.openSync(path.join(R,`video/shooting-audit${stage}-v074-stdout.log`),'w'),err=fs.openSync(path.join(R,`video/shooting-audit${stage}-v074-stderr.log`),'w');
 const r=spawnSync(process.execPath,[path.join(R,'tools/audit-shooting-v074.cjs'),String(stage)],{cwd:R,windowsHide:true,stdio:['ignore',out,err]});fs.closeSync(out);fs.closeSync(err);if(r.status!==0)throw Error('Audit failed '+stage);console.log('AUDITED',stage);
}
