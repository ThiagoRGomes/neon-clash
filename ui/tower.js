function scoreRows(body,rows){
  body.replaceChildren(...rows.map(values=>{
    const row=document.createElement("tr");
    for(const value of values)row.insertCell().textContent=value;
    return row;
  }));
}

function showAscent(){
  showScreen("ascent");
  showStage(tower.stage);
  const floors=tower.opponents.map((rival,index)=>{
    const floor=document.createElement("li");
    const num=document.createElement("b"), face=document.createElement("canvas"), name=document.createElement("span");
    num.textContent=String(index+1).padStart(2,"0");
    face.width=face.height=72;
    rosterArt(face,roster.indexOf(rival),true);
    name.textContent=rival.name;
    floor.append(num,face,name);
    if(index<tower.floor)floor.className="cleared";
    if(index===tower.floor)floor.setAttribute("aria-current","step");
    return floor;
  });
  byId("towerFloors").replaceChildren(...floors.reverse());
  byId("floorNumber").textContent="ANDAR "+(tower.floor+1)+" / "+tower.opponents.length+" · "+stages.find(s=>s.id===tower.stage).name;
  byId("nextRival").textContent=tower.opponent.name;
  rosterArt(byId("rivalArt"),roster.indexOf(tower.opponent),false);
  byId("enterFloor").focus();
}

function showSummit(){
  showScreen("summit");
  const {player,results,score}=tower;
  byId("champName").textContent=winnerLabel(0);
  byId("finalScore").textContent=score.toLocaleString("pt-BR")+" pts";
  scoreRows(byId("floorScores"),results.map((r,i)=>[i+1,r.opponent.name,r.rounds,r.points]));
  const canvas=byId("champArt"),ctx=canvas.getContext("2d");
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const sheet=player.sprite.reactions;
  const image=spriteImage(sheet.src);
  function paint(){
    if(scene!=="summit" || tower.player!==player)return;
    const rect=sheet.win,scale=Math.min(canvas.width/rect[2],canvas.height/rect[3]);
    const width=rect[2]*scale,height=rect[3]*scale;
    ctx.drawImage(image,...rect,(canvas.width-width)/2,canvas.height-height,width,height);
  }
  if(image.complete && image.naturalWidth)paint();else image.addEventListener("load",paint,{once:true});
  tone(740,.25);
  byId("finishTower").focus();
}

document.getElementById("enterFloor").onclick=()=>{if(scene==="ascent")match();};
document.getElementById("finishTower").onclick=()=>{if(scene==="summit")mainMenu();};
