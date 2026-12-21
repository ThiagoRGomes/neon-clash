let picker=1;
let pickLocked=false;
const mainModes=[["tower","Torre"],["duel","Duelo"],["training","Treino"],["settings","Controles"]];
const duelModes=[["cpu","SOLO"],["local","VERSUS"],["online","ONLINE"]];
function isDuel(){return duelModes.some(([id])=>id===byId("mode").value);}
function modeMenu(duel=false){
 showScreen("modes");
 byId("menuTitle").textContent=duel?"Duelo":"Modo de jogo";
 const list=byId("modeChoices");list.replaceChildren();
 for(const [id,name] of duel?duelModes:mainModes){
   const b=document.createElement("button");b.textContent=name;b.dataset.mode=id;
   b.onclick=()=>{
     if(id==="duel"){modeMenu(true);return;}
     if(id==="settings"){openControls();return;}
     byId("mode").value=id;if(id==="online")showLobby();else selection();
 };list.append(b);
 }
 syncVersusLock();
 list.onkeydown=e=>{
   const buttons=[...list.querySelectorAll("button:enabled")],i=buttons.indexOf(document.activeElement);
   if(["ArrowUp","ArrowDown"].includes(e.code)){e.preventDefault();buttons[(i+(e.code==="ArrowDown"?1:-1)+buttons.length)%buttons.length].focus();}
 };
 byId("backTitle").onclick=duel?()=>modeMenu():mainMenu;
 list.firstChild.focus();
}
function rosterArt(canvas,index,head,mirror=false){
 const art=roster[index].sprite,img=spriteImage(art.src);
 canvas.dataset.fighter=index;
 function paint(){
   if(canvas.dataset.fighter!==String(index))return;
   const c=canvas.getContext("2d"),W=canvas.width,H=canvas.height;
   let [x,y,w,h]=art.stand;
   c.clearRect(0,0,W,H);c.save();
   if(mirror){c.translate(W,0);c.scale(-1,1);}
   if(head){
     const size=h*.37;x+=(w-size)*.5;w=h=size;
     c.drawImage(img,x,y,w,h,0,0,W,H);
   }else{
     const k=Math.min(W/w,H/h)*roster[index].heightCm/Math.max(...roster.map(cfg=>cfg.heightCm));
     c.drawImage(img,x,y,w,h,(W-w*k)/2,H-h*k,w*k,h*k);
   }
   c.restore();
 }
 if(img.complete && img.naturalWidth)paint();else img.addEventListener("load",paint,{once:true});
}
function focusPick(){byId("rosterGrid").children[Number(byId("p"+picker).value)].focus();}
function refreshPicks(){
 const second=!byId("opponent").hidden;
 byId("opponentLabel").textContent=byId("mode").value==="cpu"?"CPU":"P2";
 for(const n of [1,2]){
   const idx=Number(byId("p"+n).value);
   const pending=onlineRoom.session && n!==picker && !onlineRoom.session.picks[n-1];
   byId("portrait"+n).style.visibility=pending?"hidden":"";
   byId("name"+n).textContent=pending?"Escolhendo…":roster[idx].name;rosterArt(byId("portrait"+n),idx,false,n===2);
   byId(n===1?"side1":"opponent").setAttribute("aria-pressed",n===picker);
 }
 const side=picker===1?"P1":byId("opponentLabel").textContent;
 byId("pickerHint").textContent=pickLocked?"Escolha confirmada · Clique em outro retrato para trocar":"Selecionando "+side+" · Escolha um lutador ou sorteie";
 [...byId("rosterGrid").children].forEach((b,i)=>{
   const tags=[];
   if((!onlineRoom.session || picker===1 || onlineRoom.session.picks[0]) && i===Number(byId("p1").value))tags.push("P1");
   if(second && (!onlineRoom.session || picker===2 || onlineRoom.session.picks[1]) && i===Number(byId("p2").value))tags.push(byId("opponentLabel").textContent);
   b.lastChild.textContent=tags.join(" / ");b.setAttribute("aria-pressed",i===Number(byId("p"+picker).value));
 });
}
function setPicker(n){picker=n;pickLocked=false;refreshPicks();}
let stopSelectionRoll=null;
function rollSelection(buttons,preview,confirm){
 if(stopSelectionRoll || !buttons.length)return;
 const panel=byId(scene),count=buttons.length,winner=Math.floor(Math.random()*count);
 const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
 const steps=reduced?1:count+3;
 let timer,marked,step=0;
 panel.inert=true;
 stopSelectionRoll=()=>{
   clearTimeout(timer);marked?.classList.remove("roll-focus");panel.inert=false;stopSelectionRoll=null;
 };
 function advance(){
   const remaining=(steps-1-step)%count;
   const index=(winner+count-remaining)%count;
   marked?.classList.remove("roll-focus");
   marked=buttons[index];marked.classList.add("roll-focus");preview(index);
   marked.scrollIntoView({block:"nearest",inline:"nearest"});
   step++;
   if(step<steps){timer=setTimeout(advance,55+step*7);return;}
   timer=setTimeout(()=>{stopSelectionRoll();confirm();},reduced?0:260);
 }
 advance();
}
function initRoster(){
 const grid=byId("rosterGrid");
 roster.forEach((cfg,i)=>{
   const b=document.createElement("button"),pic=document.createElement("canvas"),name=document.createElement("span"),tag=document.createElement("small");
   pic.width=pic.height=96;pic.setAttribute("aria-hidden","true");name.textContent=cfg.name;
   b.append(pic,name,tag);b.style.setProperty("--fighter",cfg.color);grid.append(b);rosterArt(pic,i,true);
   const preview=()=>{byId("p"+picker).value=i;refreshPicks();};
   b.onpointerenter=e=>{if(!pickLocked && e.pointerType!=="touch")preview();};
   b.onfocus=()=>{if(!pickLocked)preview();};
   b.onclick=()=>{preview();if(!onlineRoom.session && picker===1 && !byId("opponent").hidden){setPicker(2);focusPick();}else {pickLocked=true;refreshPicks();byId("pickMap").focus();}};
   b.onkeydown=e=>{
     const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.code];
     if(step){e.preventDefault();grid.children[(i+step+grid.children.length)%grid.children.length].focus();}
   };
 });
 const random=document.createElement("button");random.className="random-fighter";random.style.setProperty("--fighter","#ffdc75");
 random.innerHTML="<b aria-hidden='true'>?</b><span>Aleatório</span><small></small>";
 random.onclick=()=>rollSelection([...grid.children].slice(0,roster.length),i=>{
   byId("p"+picker).value=i;refreshPicks();
 },()=>{
   if(!onlineRoom.session && picker===1 && !byId("opponent").hidden){setPicker(2);focusPick();}
   else byId("pickMap").click();
 });
 random.onkeydown=e=>{
   const step={ArrowLeft:-1,ArrowRight:1,ArrowUp:-5,ArrowDown:5}[e.code];
   if(step){e.preventDefault();grid.children[(roster.length+step+grid.children.length)%grid.children.length].focus();}
 };
 grid.append(random);
 byId("side1").onclick=()=>{setPicker(1);focusPick();};
 byId("opponent").onclick=()=>{setPicker(2);focusPick();};
}
