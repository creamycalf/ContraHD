/* Physical keyboard codes map to native buttons; no gameplay state changes. */
'use strict';
window.Controls073=(()=>{
 const defaults={up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',fire:'KeyZ',jump:'KeyX',jumpAlt:'Space',start:'Enter',select:'ShiftLeft'};
 const buttons={up:4,down:5,left:6,right:7,fire:1,jump:0,jumpAlt:0,start:3,select:2};
 const allowed=code=>/^(Key[A-Z]|Digit[0-9]|Numpad[0-9]|Arrow(Up|Down|Left|Right)|Space|Enter|Shift(Left|Right)|Control(Left|Right)|Alt(Left|Right)|Backspace|Insert|Delete|Home|End|PageUp|PageDown|Comma|Period|Slash|Semicolon|Quote|BracketLeft|BracketRight|Backslash|Minus|Equal|Backquote)$/.test(code);
 const bindings={},api={defaults,buttons,bindings,map:{...defaults},cheatEnabled:false};
 let tail=[],literalTail=[],last=0;
 const sequence=['up','up','down','down','left','right','left','right','fire','jump'];
 function rebuild(){for(const code of Object.keys(bindings))delete bindings[code];for(const [action,code]of Object.entries(api.map))bindings[code]=buttons[action];}
 api.load=value=>{const codes=Object.keys(defaults).map(a=>value?.[a]);api.map=codes.every(allowed)&&new Set(codes).size===codes.length?Object.fromEntries(Object.keys(defaults).map((a,i)=>[a,codes[i]])):{...defaults};rebuild();};
 api.assign=(action,code)=>{if(!(action in defaults)||!allowed(code))return null;const other=Object.keys(api.map).find(a=>a!==action&&api.map[a]===code);if(other)api.map[other]=api.map[action];api.map[action]=code;rebuild();return {other};};
 api.reset=()=>api.load(defaults);
 api.resetSequence=()=>{tail=[];literalTail=[];last=0;};
 api.feed=(code,time=Date.now())=>{
  if(time-last>5000)api.resetSequence();last=time;
  const action=Object.keys(api.map).find(a=>api.map[a]===code),normalized=action==='jumpAlt'?'jump':action;
  const literal={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyB:'fire',KeyA:'jump'}[code];
  function push(list,token){list.push(token||'?');while(list.length>10)list.shift();return list.length===10&&list.every((v,i)=>v===sequence[i]);}
  const mapped=push(tail,normalized),fixed=push(literalTail,literal);
  const success=mapped||fixed;if(success){api.cheatEnabled=true;api.resetSequence();}return success;
 };
 api.label=code=>({ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Space:'空格',Enter:'Enter',ShiftLeft:'左 Shift',ShiftRight:'右 Shift',ControlLeft:'左 Ctrl',ControlRight:'右 Ctrl',AltLeft:'左 Alt',AltRight:'右 Alt',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`'}[code]||code.replace(/^Key|^Digit/,'').replace('Numpad','小键盘 '));
 rebuild();return api;
})();
