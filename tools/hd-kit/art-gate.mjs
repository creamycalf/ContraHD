import fs from 'node:fs';
import path from 'node:path';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';

export async function gate(configPath,output='output/art-gate') {
  const config=JSON.parse(fs.readFileSync(configPath,'utf8').replace(/^\uFEFF/,''));
  // Contra uses ROM masks without registration meshes. Do not silently accept
  // a mesh when the Super C registration runtime is absent.
  if(config.assets.some(asset=>asset.mesh)) throw Error('Mesh audit requires the source project registration runtime');
  fs.mkdirSync(output,{recursive:true});
  const expanded=path.join(output,'measured-input.json');fs.writeFileSync(expanded,JSON.stringify(config));
  const child=spawnSync('py',[fileURLToPath(new URL('./image-checks.py',import.meta.url)),expanded,output],{encoding:'utf8'});
  if(child.status!==0) throw Error(child.stderr||child.stdout||'Python image checks failed');
  const results=JSON.parse(fs.readFileSync(path.join(output,'image-results.json')));
  const report={status:results.every(r=>r.status==='pass')?'pass':'fail',assets:results,
    scope:'Six independent checks. Missing required evidence blocks acceptance. Contact sheet contains first 96 entries; JSON covers every entry.'};
  fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2));
  console.log(JSON.stringify({assets:results.length,counts:Object.fromEntries(['pass','fail','needs-evidence'].map(s=>[s,results.filter(r=>r.status===s).length])),output}));
  return report;
}
if(path.resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)) {
  if(!process.argv[2]) {console.error('Usage: node tools/hd-kit/art-gate.mjs <asset-spec.json> [output-directory] [--audit-only]');process.exitCode=2;}
  else {const report=await gate(process.argv[2],process.argv[3]?.startsWith('--')?undefined:process.argv[3]);if(report.status!=='pass'&&!process.argv.includes('--audit-only'))process.exitCode=1;}
}
