const commands={left:"Esquerda",right:"Direita",up:"Pular",down:"Agachar",light:"Soco",heavy:"Chute",special:"Poder",super:"Especial",dash:"Dash",guard:"Defesa"};
let capture=null;
function keyName(code){
 const names={ArrowLeft:"←",ArrowRight:"→",ArrowUp:"↑",ArrowDown:"↓",ShiftLeft:"Shift E",ShiftRight:"Shift D",Space:"Espaço",Comma:",",Period:".",Slash:"/",Semicolon:";",Quote:"'",Minus:"-",Equal:"=",BracketLeft:"[",BracketRight:"]"};
 return names[code]??code.replace(/^Key|^Digit/,"");
}
function updateLegend(){
 const holder=byId("controls");holder.replaceChildren();
 bindings.forEach((map,i)=>{
   const card=document.createElement("div");card.className="card";card.style.setProperty("--accent",i?"var(--pink)":"var(--cyan)");
   const label=document.createElement("div");label.className="player";label.textContent="P"+(i+1)+" · JOGADOR "+(i+1);
   const keys=document.createElement("div");keys.className="keys";card.append(label,keys);holder.append(card);
   const rows=Object.entries(commands).map(([action,name])=>[name,[keyName(map[action])]]);
   rows.push(["Uppercut",[keyName(map.down),keyName(map.light)]],["Chute baixo",[keyName(map.down),keyName(map.heavy)]],["Soco aéreo",["No ar",keyName(map.light)]],["Voadora",["No ar",keyName(map.heavy)]]);
   for(const [name,combo] of rows){
     const row=document.createElement("div"),wrap=document.createElement("span");row.className="binding";row.textContent=name;
     for(const key of combo){const k=document.createElement("kbd");k.textContent=key;wrap.append(k);}
     row.append(wrap);keys.append(row);
   }
 });
}
function bindingButtons(){
 const list=byId("bindingList"),i=Number(byId("bindingPlayer").value);list.replaceChildren();
 for(const [action,name] of Object.entries(commands)){
   const device=byId("bindingDevice").value;
   const b=document.createElement("button"),k=document.createElement("kbd");b.textContent=name;k.textContent=device==="pad"?padName(padBindings[i][action]):keyName(bindings[i][action]);b.append(k);list.append(b);
   b.onclick=()=>{capture={i,action,button:b,device};byId("bindingPrompt").textContent=(device==="pad"?"Pressione o novo botão para ":"Nova tecla para ")+name+" · Esc ou Start cancela.";};
 }
}
function captureBinding(e){
 if(!capture)return false;
 if(capture.device==="pad"){if(e.code==="Escape")cancelCapture();e.preventDefault();return true;}
 e.preventDefault();if(e.repeat)return true;
 const {i,action,button}=capture;
 if(e.code==="Escape"){capture=null;byId("bindingPrompt").textContent="Alteração cancelada.";return true;}
 if(!usableKey(e.code) || e.altKey || e.ctrlKey || e.metaKey){byId("bindingPrompt").textContent="Escolha outra tecla. Esc cancela.";return true;}
 if(Object.values(bindings[1-i]).includes(e.code)){
   byId("bindingPrompt").textContent="Tecla em uso. Escolha outra ou pressione Esc.";return true;
 }
 const other=Object.keys(bindings[i]).find(k=>k!==action && bindings[i][k]===e.code);
 if(other)bindings[i][other]=bindings[i][action];
 bindings[i][action]=e.code;saveBindings();
 const index=[...button.parentElement.children].indexOf(button);
 bindingButtons();byId("bindingList").children[index].focus();
 byId("bindingPrompt").textContent=commands[action]+" de P"+(i+1)+" · "+keyName(e.code);
 capture=null;updateLegend();return true;
}
function openControls(){capture=null;showScreen("settings");bindingButtons();byId("bindingPrompt").textContent="Escolha o dispositivo, o jogador e o comando.";byId("bindingPlayer").focus();}
function initControls(){
 updateLegend();
 refreshLocalSources();
 ["sourceP1","sourceP2"].forEach((id,i)=>{
   byId(id).onchange=()=>{
     const source=byId(id).value;
     if(source.startsWith("pad:") && (source===localSources[1-i] || localSources[1-i]==="auto"))localSources[1-i]="keyboard";
     localSources[i]=source;
     try{localStorage.setItem(sourceStorage,JSON.stringify(localSources));}catch{}
     clearPad();refreshLocalSources();
   };
 });
 byId("closeSettings").onclick=()=>{capture=null;modeMenu();};
 byId("bindingDevice").onchange=byId("bindingPlayer").onchange=()=>{capture=null;bindingButtons();byId("bindingPrompt").textContent="Selecione um comando para remapear.";};
 byId("resetBindings").onclick=()=>{
   capture=null;bindings.forEach((map,i)=>Object.assign(map,defaultBindings[i]));saveBindings();padBindings.forEach(map=>Object.assign(map,padDefaults));savePadBindings();
   bindingButtons();updateLegend();byId("bindingPrompt").textContent="Mapeamentos de P1 e P2 restaurados.";
 };
}
function refreshLocalSources(){
 ["sourceP1","sourceP2"].forEach((id,i)=>{
   const select=byId(id),value=localSources[i];
   const device=touchLayout.matches?"Toque + teclado":"Teclado P"+(i+1);
   const options=[new Option(device,"keyboard")];
   if(i===0)options.unshift(new Option(localDevice(0)?.id?"Automático · "+localDevice(0).id:touchLayout.matches?"Toque · Auto":"Automático · teclado P1","auto"));
   for(const p of detectedPads)options.push(new Option((p.index+1)+" · "+p.id,deviceKey(p)));
   if(!options.some(o=>o.value===value))options.push(new Option("Controle desconectado",value));
   select.replaceChildren(...options);select.value=value;
 });
}

function cancelCapture(){capture=null;byId("bindingPrompt").textContent="Alteração cancelada.";}
function padName(n){return ["A / ×","B / ○","X / □","Y / △","LB / L1","RB / R1","LT / L2","RT / R2","Select","Start","L3","R3","↑","↓","←","→"][n]??("Botão "+n);}
function assignPadButton(n){
 const {i,action,button}=capture,map=padBindings[i];
 const other=Object.keys(map).find(k=>k!==action && map[k]===n);
 if(other)map[other]=map[action];
 map[action]=n;savePadBindings();capture=null;
 const index=[...button.parentElement.children].indexOf(button);
 bindingButtons();byId("bindingList").children[index].focus();
 byId("bindingPrompt").textContent=commands[action]+" de P"+(i+1)+" · "+padName(n)+(other?" · "+commands[other]+" agora usa "+padName(map[other]):"");
}
