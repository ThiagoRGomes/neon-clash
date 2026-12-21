const touchLayout=matchMedia("(any-pointer: coarse), (max-width: 720px), (max-height: 500px) and (max-width: 1024px)");
const touchDeck=document.getElementById("touchDeck");
const fingers=new Map();
const touchButtons=new Map();
const pauseTouch=document.createElement("button");
pauseTouch.id="pauseTouch";
pauseTouch.textContent="Ⅱ Pausa";
pauseTouch.hidden=true;
pauseTouch.onclick=()=>pause();
document.querySelector(".bottom").prepend(pauseTouch);

function resetTouches(){
  fingers.clear();
  for(const [key,button] of touchButtons){
    held.delete(key);
    pressed.delete(key);
    button.classList.remove("pushed");
  }
}

function updateTouchDeck(){
  const playing=scene==="intro" || scene==="fight";
  const versus=byId("mode").value==="local";
  document.body.classList.toggle("mobile",touchLayout.matches);
  document.body.classList.toggle("playing",playing);
  touchDeck.hidden=!touchLayout.matches || !playing;
  touchDeck.classList.toggle("versus",versus);
  touchDeck.lastElementChild.hidden=!versus;
  pauseTouch.hidden=touchDeck.hidden || !!onlineRoom.session;
}

function setFinger(id,actions){
  const previous=fingers.get(id) || [];
  if(actions.length)fingers.set(id,actions);
  else fingers.delete(id);
  for(const key of previous){
    if([...fingers.values()].some(keys=>keys.includes(key)))continue;
    held.delete(key);
    touchButtons.get(key).classList.remove("pushed");
  }
  for(const key of actions){
    if(!held.has(key))pressed.add(key);
    held.add(key);
    touchButtons.get(key).classList.add("pushed");
  }
}

function makeTouchPad(index){
  const pad=document.createElement("section");
  pad.className="touch-pad";
  pad.setAttribute("aria-label","Comandos P"+(index+1));
  const prefix="touch"+index;
  const directions={left:"◀",right:"▶",up:"▲",down:"▼"};
  for(const group of ["directions","attacks"]){
    const zone=document.createElement("div");
    zone.className=group;
    pad.append(zone);
    const directional=group==="directions";
    const actions=directional?Object.keys(directions):["special","super","light","heavy","dash","guard"];
    for(const action of actions){
      const button=document.createElement("button");
      button.dataset.action=action;
      button.textContent=directions[action] || commands[action];
      button.setAttribute("aria-label",commands[action]+" P"+(index+1));
      zone.append(button);
      touchButtons.set(prefix+action,button);
    }
    function steer(event){
      const rect=zone.getBoundingClientRect();
      const dx=(event.clientX-rect.left)/rect.width-.5;
      const dy=(event.clientY-rect.top)/rect.height-.5;
      const keys=[];
      if(Math.abs(dx)>Math.max(.105,Math.abs(dy)*.45))keys.push(prefix+(dx<0?"left":"right"));
      if(Math.abs(dy)>Math.max(.105,Math.abs(dx)*.45))keys.push(prefix+(dy<0?"up":"down"));
      setFinger(event.pointerId,keys);
    }
    zone.onpointerdown=event=>{
      if(scene!=="fight" || event.button!==0)return;
      event.preventDefault();
      const action=event.target.dataset.action;
      if(!directional && !action)return;
      zone.setPointerCapture(event.pointerId);
      if(directional)steer(event);
      else setFinger(event.pointerId,[prefix+action]);
    };
    if(directional)zone.onpointermove=event=>{
      if(scene==="fight" && zone.hasPointerCapture(event.pointerId))steer(event);
    };
    zone.onpointerup=zone.onpointercancel=zone.onlostpointercapture=event=>setFinger(event.pointerId,[]);
  }
  return pad;
}
touchDeck.append(makeTouchPad(0),makeTouchPad(1));
touchDeck.oncontextmenu=event=>event.preventDefault();
document.body.classList.toggle("mobile",touchLayout.matches);
touchLayout.addEventListener("change",()=>{resetTouches();updateTouchDeck();refreshLocalSources();});
window.addEventListener("orientationchange",resetTouches);
document.addEventListener("visibilitychange",()=>{
  if(document.hidden){clearPad();pause();}
});
