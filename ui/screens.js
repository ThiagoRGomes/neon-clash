const byId=id=>document.getElementById(id);
function titleArena(){
  const arena=new Fight(roster[0],roster[1]);
  arena.f[0].x=205;arena.f[1].x=755;
  return arena;
}
let scene="title", debug=false, sound=false, audio, game=titleArena();
let carriedPoints=[0,0];
let bot, wins=[0,0], round=1, countdown=0, ticks=0, pausedFrom, tower=null, towerWon=false;
function tone(frequency,duration=.075){
  if(!audio || !sound)return;
  const osc=audio.createOscillator(), gain=audio.createGain(), now=audio.currentTime;
  osc.type="triangle";osc.frequency.setValueAtTime(frequency,now);osc.frequency.exponentialRampToValueAtTime(frequency*.45,now+duration);
  gain.gain.setValueAtTime(.12,now);gain.gain.exponentialRampToValueAtTime(.001,now+duration);osc.connect(gain);gain.connect(audio.destination);osc.start();osc.stop(now+duration);
}
byId("sound").onclick=()=>{
  audio??=new AudioContext();audio.resume();sound=!sound;byId("sound").textContent=sound?"♪  SOM ON":"♪  SOM OFF";byId("sound").setAttribute("aria-pressed",sound);tone(440);
};
for(const stage of stages)byId("arenaPick").add(new Option(stage.name,stage.id));
document.body.dataset.scene=scene;
let mapLocked=false,resultTimer;
for(const stage of stages){
 const button=document.createElement("button"),label=document.createElement("span");
 button.style.backgroundImage='url("'+imageUrl("assets/cenarios/"+stage.id+".png")+'")';label.textContent=stage.name;
 button.dataset.stage=stage.id;button.append(label);
 const preview=()=>{byId("arenaPick").value=stage.id;showStage(stage.id);};
 button.onclick=()=>{mapLocked=true;preview();byId("fightBtn").focus();};
 button.onfocus=()=>{if(!mapLocked)preview();};
 button.onpointerenter=e=>{if(!mapLocked && e.pointerType==="mouse" && !button.disabled)preview();};
 byId("mapChoices").append(button);
}
const randomMap=document.createElement("button");randomMap.textContent="⚄  Sortear cenário";
randomMap.onclick=()=>rollSelection([...byId("mapChoices").querySelectorAll("[data-stage]")],i=>{
 const stage=stages[i];
 byId("arenaPick").value=stage.id;showStage(stage.id);
},()=>byId("fightBtn").click());
byId("mapChoices").append(randomMap);
function showStage(id){
  const stage=stages.find(item=>item.id===id)??stages[0];
  game.stage=stage.id;
  for(const button of byId("mapChoices").children)button.setAttribute("aria-pressed",button.dataset.stage===stage.id);
  byId("arenaName").textContent=stage.name.toLocaleUpperCase("pt-BR");
  spriteImage("assets/cenarios/"+stage.id+".png");
}
byId("arenaPick").onchange=()=>showStage(byId("arenaPick").value);
function updateMode(){
 const mode=byId("mode").value, network=mode==="online";
 const inputs=byId("localInputs");
 inputs.hidden=inputs.disabled=mode!=="local" || scene!=="select";
 byId("pickMap").textContent=network?"Confirmar lutador":mode==="tower"?"Iniciar torre":"Escolher cenário";
 byId("levelLabel").hidden=mode!=="cpu";byId("opponent").hidden=mode==="tower";
 byId("side1").disabled=byId("opponent").disabled=network;
 byId("backFighters").textContent=byId("backModes").textContent=network?"Sair da sala":"Voltar";
 byId("fightBtn").textContent=mode==="training"?"INICIAR TREINO":"COMEÇAR LUTA";
 const offline=location.protocol==="file:", locked=onlineRoom.busy || !!onlineRoom.session;
 for(const id of ["roomCode","joinRoom","createRoom","openJoin"])byId(id).disabled=offline || locked;
 byId("serverLink").hidden=!offline;
}
function showLobby(status="",join=false){
 showScreen("lobby");updateMode();byId("arenaName").textContent="SALA ONLINE";
 const session=onlineRoom.session;
 byId("roomChoices").hidden=!!session || join;
 byId("joinForm").hidden=!!session || !join;
 byId("shareCode").hidden=!session;
 byId("shareCode").textContent=session?"Sala "+session.code:"";
 byId("roomStatus").textContent=location.protocol==="file:"?"Abra a versão de rede para jogar online.":status;
 byId("backLobby").textContent=session?"Sair da sala":"Voltar";
 byId(session?"backLobby":join?"roomCode":"createRoom").focus();
}
byId("createRoom").onclick=()=>onlineRoom.enter(false);
byId("openJoin").onclick=()=>showLobby("",true);
byId("joinForm").onsubmit=e=>{e.preventDefault();onlineRoom.enter(true);};
byId("backLobby").onclick=()=>{
 if(onlineRoom.session || onlineRoom.busy)onlineRoom.exit();
 else if(!byId("joinForm").hidden)showLobby();
 else modeMenu(true);
};
byId("leaveRoom").onclick=()=>onlineRoom.exit();
initControls();
function toggleDebug(){debug=!debug;byId("debugState").textContent=debug?"ON":"OFF";byId("debug").setAttribute("aria-pressed",debug);}
byId("debug").onclick=toggleDebug;
function showScreen(name){
 clearTimeout(resultTimer);byId("resultActions").hidden=true;
 stopSelectionRoll?.();
 const signal=byId("fightSignal");
 signal.hidden=!(scene==="intro" && name==="fight");
 byId("roomScore").hidden=true;
 scene=name;document.body.dataset.scene=name;clearPad();
 updateTouchDeck();
 byId("leaveRoom").hidden=!onlineRoom.session || ["select","maps","lobby"].includes(name);
 const actionHost=byId(name==="round" || name==="victory"?"resultActions":"message");
 if(byId("messageActions").parentElement!==actionHost)actionHost.append(byId("messageActions"));
 byId("restart").hidden=name!=="pause";byId("mainMenu").hidden=name!=="pause";
 byId("title").hidden=name!=="title";for(const id of ["modes","lobby","select","maps","settings","ascent","summit"])byId(id).hidden=name!==id;
 byId("hud").hidden=!["intro","fight","round","victory","pause"].includes(name);
 byId("message").hidden=!["intro","round","victory","pause"].includes(name);
 byId("status").textContent=({lobby:"SALA ONLINE",ascent:"SUBIDA DA TORRE",summit:"TORRE CONCLUÍDA",title:"AGUARDANDO JOGADORES",modes:"MODO DE JOGO",settings:"CONFIGURAÇÃO DE CONTROLES",select:"SELEÇÃO DE LUTADORES",maps:"SELEÇÃO DE CENÁRIO",intro:"PREPARANDO ROUND",fight:"EM COMBATE",round:"ROUND ENCERRADO",victory:"FIM DE PARTIDA",pause:"PAUSADO"})[name];
 if(name==="fight" && game.training)byId("status").textContent="TREINO · P2 REGENERA VIDA"+(game.f[0].cfg.super?" · ESPECIAL INFINITO":"");
}
byId("fightSignal").addEventListener("animationend",()=>{byId("fightSignal").hidden=true;});
function mapMenu(){mapLocked=false;showScreen("maps");showStage(byId("arenaPick").value);updateMode();byId("mapChoices").querySelector('[aria-pressed="true"]').focus();}
function selection(){
 if(!byId("rosterGrid").childElementCount)initRoster();
 tower=null;showScreen("select");showStage(byId("arenaPick").value);updateMode();
 setPicker((onlineRoom.session?.side??0)+1);focusPick();
}
function message(caption,headline,quote,button,change=false){
 byId("next").disabled=false;
 byId("change").disabled=false;
 byId("caption").textContent=caption;byId("headline").textContent=headline;byId("quote").textContent=quote;byId("next").hidden=!button;byId("next").textContent=button||"";byId("change").hidden=!change;
 if(button && (scene==="round" || scene==="victory")){
   resultTimer=setTimeout(()=>{
     byId("resultActions").hidden=false;byId("message").hidden=true;byId("next").focus();
   },2200);
 }else if(button)byId("next").focus();
}
function newRound(){
 const configs=["p1","p2"].map(id=>roster[Number(byId(id).value)]);
 if(tower)configs[1]=tower.opponent;
 configs.forEach(preloadFighter);
 game=new Fight(...configs,{training:byId("mode").value==="training"});
 if(onlineRoom.connected)onlineRoom.startRound();
 bot=tower?tower.createBot():byId("mode").value==="cpu"?new Bot(byId("level").selectedIndex):null;
 showStage(tower?tower.stage:byId("arenaPick").value);
 particles=[];shake=0;
 countdown=75;showScreen("intro");message(tower?tower.label:game.training?"TREINO":"MELHOR DE TRÊS","ROUND "+round,tower?"Contra "+tower.opponent.name:"");hud();tone(320);
}
function match(){carriedPoints=[tower?.score??0,0];if(onlineRoom.connected)carriedPoints=onlineRoom.total.slice();wins=[0,0];round=1;newRound();}
const recordCache=new Map();
function arcadeRecord(mode,score){
 const key="neon-clash.hiscore."+mode;
 if(!recordCache.has(key)){
   let stored=0;
   try{stored=Number(localStorage.getItem(key));}catch{}
   recordCache.set(key,Number.isSafeInteger(stored)&&stored>0?stored:0);
 }
 if(score>recordCache.get(key)){
   recordCache.set(key,score);
   try{localStorage.setItem(key,String(score));}catch{}
 }
 return recordCache.get(key);
}
function livePoints(){
 return (onlineRoom.rollback?.points??game.arcadePoints).map((p,i)=>p+carriedPoints[i]);
}
function winnerLabel(side){
 if(side<0)return "Empate";
 const f=game.f[side];
 return f.cfg.name+" WIN"+(f.hp===f.cfg.hp?" · PERFECT":"");
}
function hud(view=game,points=livePoints()){
 const mode=byId("mode").value;
 const eligible=onlineRoom.session?points[onlineRoom.session.side]:mode==="local"?Math.max(...points):points[0];
 const record=view.training?0:arcadeRecord(mode,eligible);
 view.f.forEach((f,i)=>{
   const el=byId(i?"rightHud":"leftHud");el.style.setProperty("--accent",i?"#ff85b9":"#70efdc");
   if(!el.firstChild)el.innerHTML="<div class='fighter-heading'><b class='player-tag'></b><span class='fighter-name'></span><span class='round-pips'></span></div><div class='arcade-score'></div><div class='hp'><b class='damage-trail' aria-hidden='true'></b><i></i></div><div class='meter' role='meter' aria-valuemin='0' aria-valuemax='100'><i></i></div><strong class='hit-counter' hidden></strong>";
   const [tag,name,pips]=el.firstChild.children;
   tag.textContent=i?(bot?"CPU":"P2"):"P1";name.textContent=f.cfg.name+(f.haste?" ⚡ "+Math.ceil(f.haste/60)+"s":"");
   pips.textContent=view.training?"":"●".repeat(wins[i])+"○".repeat(2-wins[i]);
   const scoreLine=el.children[1];
   scoreLine.hidden=!!view.training;
   scoreLine.textContent="SCORE "+points[i].toLocaleString("pt-BR")+(i===0?"   HI-SCORE "+record.toLocaleString("pt-BR"):"");
   const bar=el.children[2], fill=bar.lastChild, trail=bar.firstChild, health=f.hp/f.cfg.hp;
   if(fill.dataset.health!==String(health)){
     trail.classList.toggle("losing-life",health<Number(fill.dataset.health));
     trail.style.transform="scaleX("+health+")";
     fill.style.transform="scaleX("+health+")";fill.dataset.health=String(health);
   }
   el.children[3].hidden=!f.cfg.super;
   el.children[3].firstChild.style.width=f.energy+"%";
   el.children[3].classList.toggle("ready",f.energy>=100);
   el.children[3].setAttribute("aria-label","Especial de "+f.cfg.name);
   el.children[3].setAttribute("aria-valuenow",Math.round(f.energy));
   const counter=el.lastChild;
   counter.hidden=!(view.tick<f.countUntil);
   if(!counter.hidden)counter.textContent=f.hitCount+" "+f.hitLabel;
 });byId("clock").textContent=view.training?"∞":String(Math.max(0,Math.ceil(view.time/60))).padStart(2,"0");
}
function finish(w){
 if(w>=0)wins[w]++;
 const victory=w>=0 && wins[w]===2;
 const combatTotal=carriedPoints[0]+game.arcadePoints[0]-(tower?.score??0);
 if(victory)carriedPoints=carriedPoints.map((p,i)=>p+matchPoints(wins[i],wins[1-i]));
 hud();
 if(tower && victory && w===0){
   tower.recordWin(wins,combatTotal);
   if(tower.last){showSummit();return;}
 }
 showScreen(victory?"victory":"round");
 let button=victory?"REVANCHE":"PRÓXIMO ROUND";
 if(w>=0)round++;
 if(tower && victory){
   towerWon=w===0;
   byId("status").textContent=towerWon?(tower.last?"TORRE CONCLUÍDA":"ANDAR VENCIDO"):"FIM DA TORRE";
   button=towerWon&&!tower.last?"SUBIR ANDAR":"JOGAR TORRE NOVAMENTE";
 }
 resultMessage(w,onlineRoom.connected && !victory?null:button,victory);
 if(onlineRoom.connected){
   if(victory){
     onlineRoom.scoreboard(game.f,livePoints());
     onlineRoom.socket.send(JSON.stringify({type:"finished",round:onlineRoom.roundId}));
   }else countdown=120;
 }
}
function resultMessage(winner,button,change=false){
 message("",winnerLabel(winner),"",button,change);
}
function pause(){if(!onlineRoom.session && (scene==="fight"||scene==="intro")){pausedFrom=scene;showScreen("pause");message("PAUSA","Jogo pausado","","CONTINUAR",game.training);}}
function proceed(){
 if(onlineRoom.session){
   if(scene==="victory")onlineRoom.vote(onlineRoom.session.side);
   return;
 }
 if(scene==="victory" && tower){
   if(towerWon)tower.floor++;
   else tower=new Tower(tower.player);
   showAscent();return;
 }
 if(scene==="victory")match();else if(scene==="round"){carriedPoints=carriedPoints.map((p,i)=>p+game.arcadePoints[i]);newRound();}else if(scene==="pause"){showScreen(pausedFrom);if(scene==="intro")message("MELHOR DE TRÊS","ROUND "+round,"Prepare-se!");}
}
byId("start").onclick=()=>{mobileFullscreen();modeMenu();};

byId("backModes").onclick=()=>onlineRoom.session?onlineRoom.exit():modeMenu(isDuel());byId("pickMap").onclick=()=>{
 if(onlineRoom.session){
   const fighter=roster[Number(byId("p"+picker).value)].id;
   onlineRoom.socket.send(JSON.stringify({type:"pick",fighter}));
   showLobby("Confirmando lutador…");return;
 }
 if(byId("mode").value==="tower"){tower=new Tower(roster[Number(byId("p1").value)]);showAscent();}
 else mapMenu();
};byId("backFighters").onclick=()=>onlineRoom.session?onlineRoom.exit():selection();
byId("next").onclick=proceed;
byId("change").onclick=()=>onlineRoom.connected?onlineRoom.changeFighters():selection();
byId("fightBtn").onclick=()=>{
 const mode=byId("mode").value;
 if(mode==="online"){
   if(onlineRoom.session?.side===0){onlineRoom.socket.send(JSON.stringify({type:"stage",stage:byId("arenaPick").value}));showLobby("Preparando a arena…");}
   return;
 }
 tower=null;match();
};
byId("restart").onclick=match;
byId("mainMenu").onclick=mainMenu;
function mainMenu(){
  game=titleArena();tower=null;particles=[];shake=0;
  showScreen("title");byId("arenaName").textContent="SÃO PAULO";byId("start").focus();
};
window.addEventListener("blur",()=>{clearPad();pause();});
window.addEventListener("keydown",e=>{
 if(scene==="settings" && captureBinding(e))return;
 if(e.code==="KeyH"&&!e.repeat){toggleDebug();return;}
 if(e.code==="Enter" && scene==="title" && (document.activeElement===document.body||document.activeElement===byId("start"))){e.preventDefault();byId("start").click();return;}
 if(!["fight","intro"].includes(scene))return;
 if(e.code==="Escape"){pause();return;}
 if(!bindings.some(map=>Object.values(map).includes(e.code)))return;
 e.preventDefault();
 if(e.repeat || held.has(e.code))return;
 if(scene==="fight")keyboardDirection(e.code,true,e.timeStamp);
 held.add(e.code);pressed.add(e.code);
});
window.addEventListener("keyup",e=>{
 if(held.delete(e.code) && scene==="fight")keyboardDirection(e.code,false,e.timeStamp);
});
runLoop(()=>{
 pollControllers();
 if(onlineRoom.connected && scene==="round" && --countdown<=0){carriedPoints=livePoints();newRound();return;}
 if(scene==="pause")return;
 if(!game.focusMask){ticks++;ageEffects();}
 if(scene==="intro" && --countdown<=0){showScreen("fight");if(tower)byId("status").textContent=tower.label;tone(620);return;}
 if(scene!=="fight")return;
 if(onlineRoom.connected){onlineRoom.play();return;}
 const pads=[readPad(0),bot?bot.read(game.f[1],game.f[0]):readPad(1)];
 if(!game.stop)pressed.clear();
 game.step(pads);game.impacts.forEach(hit=>{spark(hit);tone(hit.blocked?190:hit.heavy?115:280);});hud();
 const result=game.result();if(result!==null)finish(result);
},()=>{
 const ko=onlineRoom.connected?onlineRoom.rollback?.ko:game.winner!==null && game.f.some(f=>f.hp===0);
 byId("koSignal").hidden=scene!=="fight" || !ko;
 if(["lobby","title","modes","settings","ascent","summit"].includes(scene))return;
 drawArena(game,debug,ticks);
 if(onlineRoom.connected)onlineRoom.drawCount++;
});
