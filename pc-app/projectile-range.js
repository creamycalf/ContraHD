/* Candidate policy is opt-in, stored alongside the existing display settings. */
(()=>{
 campaignReady059.then(()=>{
  const label=document.createElement('label'),input=document.createElement('input');
  input.type='checkbox';input.id='original-range';input.checked=!!campaign059.profile.settings.originalRange;
  label.append(input,document.createTextNode(' 原版屏宽射程与淡出（候选）'));
  $('settings-menu').querySelector('.settings').append(label);
  input.onchange=()=>{campaign059.profile.settings.originalRange=input.checked;campaign059.persist(false);paint();};
 });
})();
