window.auditScenes068=async()=>{
 const report={passed:false,fixture:true,layouts:[],nativeMismatch:0,glErrors:0,missing:[]};
 window.v068DetailsOnly=true;
 try{await runCorrectionLayoutFixtures(report);}finally{delete window.v068DetailsOnly;}
 report.passed=report.layoutCoreReadonly&&!report.glErrors&&report.dynamic.length>=9&&report.dynamic.every(r=>r.passed&&r.nativeReadonly);
 return report;
};
