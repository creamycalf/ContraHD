/* Reclassify retained decoded dimensions offline; no game or route execution. */
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const prior=JSON.parse(fs.readFileSync(path.join(root,'verification-current/resolution/report.json'),'utf8'));
if(!prior.auditCompleted)throw Error('Retained size audit is incomplete');
const threshold=4.5;
const classify=items=>items.map(x=>({...x,passed:x.density!==null&&x.density>=threshold}));
const scenes=classify(prior.scenes),poses=classify(prior.poses);
const report={scope:'Offline reclassification of retained decoded dimensions under the 1080p foreground rule. No fresh visibility or runtime validation. Background target is 2; flattened scene images contain foreground and use 4.5.',threshold,backgroundThreshold:2,source:'verification-current/resolution/report.json',scenes,poses,summary:{scenes:scenes.length,sceneFailures:scenes.filter(x=>!x.passed).length,poses:poses.length,poseFailures:poses.filter(x=>!x.passed).length,previousSceneFailures:prior.summary.sceneFailures,previousPoseFailures:prior.summary.poseFailures}};
const failures=poses.filter(x=>!x.passed);
// Retain only deficiencies here; the original audit already contains all 312 crops.
fs.writeFileSync(path.join(root,'verification-current/resolution/report-1080p.json'),JSON.stringify({...report,poses:failures,poseScope:'Only remaining deficiencies; all passing dimensions retained in source audit'},null,2));
fs.writeFileSync(path.join(root,'art/actor-density-candidate/all-plan-1080p.json'),JSON.stringify(failures,null,2));
console.log(JSON.stringify(report.summary));
