const defaultBindings = [
  {left:"KeyA",right:"KeyD",up:"KeyW",down:"KeyS",light:"KeyF",heavy:"KeyG",special:"KeyR",super:"KeyT",dash:"ShiftLeft",guard:"KeyE"},
  {left:"ArrowLeft",right:"ArrowRight",up:"ArrowUp",down:"ArrowDown",light:"KeyK",heavy:"KeyL",special:"KeyO",super:"KeyP",dash:"ShiftRight",guard:"KeyI"}
];
const bindings=defaultBindings.map(map=>({...map}));
const bindingsKey="neon-clash.keyboard.v1";
function usableKey(code){
 return typeof code==="string" && code!=="KeyH" && /^(Key[A-Z]|Digit[0-9]|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space|Numpad([0-9]|Add|Subtract|Multiply|Divide|Decimal)|Bracket(Left|Right)|Comma|Period|Slash|Backslash|Semicolon|Quote|Minus|Equal|IntlBackslash)$/.test(code);
}
try{
 const stored=JSON.parse(localStorage.getItem(bindingsKey));
 if(stored){
   const used=new Set(stored.flatMap(map=>Object.values(map)));
   for(const [i,map] of stored.entries())if(map.guard===undefined){
     map.guard=[defaultBindings[i].guard,..."ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("").map(c=>"Key"+c)].find(k=>usableKey(k)&&!used.has(k));
     used.add(map.guard);
   }
 }
 const keys=defaultBindings.flatMap((map,i)=>Object.keys(map).map(action=>stored?.[i]?.[action]));
 if(keys.every(usableKey) && new Set(keys).size===keys.length){
   bindings.forEach((map,i)=>{for(const action of Object.keys(map))map[action]=stored[i][action];});
 }
}catch{}
function saveBindings(){try{localStorage.setItem(bindingsKey,JSON.stringify(bindings));}catch{}}
const held = new Set(), pressed = new Set();
const doubleTapMs=260, tapHoldMs=175;
const directionTaps=new Map();
function directionChange(source,side,down,time){
  const first=directionTaps.get(source);
  if(!down){
    if(first?.side===side)first.released=time-first.time<tapHoldMs;
    return;
  }
  if(first?.released && first.side===side && time-first.time<=doubleTapMs){
    pressed.add(source+(side==="left"?"dashLeft":"dashRight"));
    directionTaps.delete(source);
  }else directionTaps.set(source,{side,time});
}
function keyboardDirection(code,down,time){
  bindings.forEach((map,i)=>{
    if(code===map.left || code===map.right)
      directionChange("keyboard"+i,code===map.left?"left":"right",down,time);
  });
}
const localSources=["auto","keyboard"];
const sourceStorage="neon-clash.local-inputs.v1";
try{
 const saved=JSON.parse(localStorage.getItem(sourceStorage));
 if(Array.isArray(saved) && saved.length===2 && saved.every(s=>typeof s==="string" && (s==="auto"||s==="keyboard"||s.startsWith("pad:"))))localSources.splice(0,2,...saved);
}catch{}
const deviceKey=p=>"pad:"+p.index+":"+p.id;
let detectedPads=[];
function localDevice(i){
 const source=localSources[i];
 if(source==="auto")return detectedPads.find(p=>deviceKey(p)!==localSources[1-i]);
 return detectedPads.find(p=>deviceKey(p)===source);
}
function readPad(index) {
  const pad={};
  const local=byId("mode").value==="local";
  const keyboard=!local || localSources[index]==="keyboard" || (localSources[index]==="auto" && !localDevice(index));
  for(const [action,key] of Object.entries(bindings[index])) {
    const keys=["left","right","down","guard"].includes(action)?held:pressed;
    pad[action]=(keyboard && keys.has(key)) || keys.has("pad"+index+action) || keys.has("touch"+index+action);
  }
  const tapped=side=>pressed.has("touch"+index+side) || pressed.has("pad"+index+side) ||
    (keyboard && pressed.has("keyboard"+index+side));
  const dashLeft=tapped("dashLeft");
  if(dashLeft || tapped("dashRight")){
    pad.dash=true;
    pad.left=dashLeft;
    pad.right=!dashLeft;
  }
  return pad;
}
function clearPad(){
  directionTaps.clear();
  held.clear();
  pressed.clear();
  if(typeof resetTouches==="function")resetTouches();
}

const padDefaults={left:14,right:15,up:12,down:13,light:2,heavy:0,special:3,super:1,dash:5,guard:4};
const padBindings=[{...padDefaults},{...padDefaults}];
const padStorage="neon-clash.gamepads.v1";
try{
 const saved=JSON.parse(localStorage.getItem(padStorage));
 padBindings.forEach((map,i)=>{
   if(saved?.[i] && saved[i].guard===undefined){
     saved[i].guard=[4,6,7,8,10,11,0,1,2,3,5,12,13,14,15,16].find(n=>!Object.values(saved[i]).includes(n));
   }
   const values=Object.keys(map).map(k=>saved?.[i]?.[k]);
   if(values.every(n=>Number.isInteger(n)&&n>=0&&n<64&&n!==9) && new Set(values).size===values.length)Object.assign(map,saved[i]);
 });
}catch{}
function savePadBindings(){try{localStorage.setItem(padStorage,JSON.stringify(padBindings));}catch{}}
const controllerSlots=[null,null],previousButtons=[new Set(),new Set()];
const previousRaw=[new Set(),new Set()],previousMenu=[new Set(),new Set()];
function pollControllers(){
 let pads;
 try{pads=Array.from(navigator.getGamepads?.()??[]).filter(p=>p?.connected && p.mapping==="standard");}
 catch{return;}
 const changed=pads.length!==detectedPads.length || pads.some((p,n)=>deviceKey(p)!==deviceKey(detectedPads[n]));
 detectedPads=pads;
 if(changed)refreshLocalSources();
 const localFight=byId("mode").value==="local" && (scene==="fight" || scene==="intro");
 const assigned=localFight?[localDevice(0),localDevice(1)]:pads.slice(0,2);
 for(let i=0;i<2;i++){
   if(controllerSlots[i]!==null && assigned[i]?.index!==controllerSlots[i]){
     controllerSlots[i]=null;
     directionTaps.delete("pad"+i);
     pressed.delete("pad"+i+"dashLeft");pressed.delete("pad"+i+"dashRight");
     for(const action of Object.keys(padDefaults)){const key="pad"+i+action;held.delete(key);pressed.delete(key);}
     previousButtons[i].clear();previousRaw[i].clear();previousMenu[i].clear();
   }
 }
 for(const [i,p] of assigned.entries()){
   if(!p)continue;
   if(controllerSlots[i]===null){controllerSlots[i]=p.index;
     if(scene==="title" && document.activeElement===document.body)byId("start").focus();
   }
   const raw=new Set(p.buttons.flatMap((b,n)=>b.pressed?[n]:[]));
   const fresh=[...raw].filter(n=>!previousRaw[i].has(n));
   previousRaw[i]=raw;
   const axis={left:p.axes[0]<-.5,right:p.axes[0]>.5,up:p.axes[1]<-.5,down:p.axes[1]>.5};
   const nav=new Set(Object.keys(axis).filter(k=>axis[k]||raw.has(padDefaults[k])));
   const step=[...nav].find(k=>!previousMenu[i].has(k));previousMenu[i]=nav;
   const fighting=scene==="fight" || scene==="intro";
   for(const [action,n] of Object.entries(padBindings[i])){
     const key="pad"+i+action,down=raw.has(n)||axis[action];
     if(scene==="fight" && (action==="left" || action==="right") && !!down!==previousButtons[i].has(key))
       directionChange("pad"+i,action,down,performance.now());
     if(down){
       if(fighting){held.add(key);if(!previousButtons[i].has(key))pressed.add(key);}
       previousButtons[i].add(key);
     }else{held.delete(key);previousButtons[i].delete(key);}
   }
   if(scene==="settings" && capture){
     if(fresh.includes(9))cancelCapture();
     else if(capture.device==="pad" && fresh.length && p.index===(localDevice(capture.i)?.index??controllerSlots[capture.i]??(pads.length===1?p.index:null)))assignPadButton(fresh[0]);
     continue;
   }
   if(fighting){if(fresh.includes(9))pause();continue;}
   if(fresh.includes(1) || (scene==="pause" && fresh.includes(9)))menuBack();
   else if(fresh.includes(0)||fresh.includes(9))menuConfirm();
   else if(step)menuMove(step);
 }
 if(scene==="settings"){
   const connected=detectedPads.map(p=>(p.index+1)+" · "+p.id);
   byId("padStatus").textContent=connected.length?"Controle conectado · "+connected.join(" e "):"Conecte um controle e pressione um botão.";
 }
}
