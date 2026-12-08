const onlineRoom={
  session:null, busy:false, source:null, pending:null, sending:false, lastHeld:"", lastSent:0,
  async request(action,data={},session=this.session){
    const res=await fetch("/api/"+action,{method:"POST",headers:{"Content-Type":"application/json",...(session?{Authorization:"Bearer "+session.token}:{})},body:JSON.stringify(data),signal:AbortSignal.timeout(8000)});
    const result=await res.json();
    if(!res.ok)throw new Error(result.error||"Falha na conexão.");
    return result;
  },
  async enter(join){
    if(this.busy || this.session)return;
    this.busy=true;updateMode();
    try{
      const fighter=roster[Number(byId("p1").value)].id;
      const session=await this.request(join?"join":"create",{fighter,stage:byId("arenaPick").value,code:byId("roomCode").value.trim()});
      game=titleArena();
      this.session=session;this.pending=null;this.lastHeld="";
      byId("roomStatus").textContent="Sala "+session.code+" · aguardando o outro jogador";
      const stream=new EventSource("/events?session="+session.token);this.source=stream;
      stream.addEventListener("frame",e=>{if(this.session===session)onlineFrame(JSON.parse(e.data));});
      stream.addEventListener("ended",e=>this.exit(JSON.parse(e.data)));
      stream.onerror=()=>this.exit("Conexão interrompida. Crie ou entre em outra sala.");
    }catch(err){byId("roomStatus").textContent=err.message;}
    finally{this.busy=false;updateMode();}
  },
  exit(reason="Você saiu da sala."){
    const session=this.session;if(!session)return;
    this.source?.close();this.source=null;this.session=null;this.pending=null;this.sending=false;
    this.request("leave",{},session).catch(()=>{});
    game=titleArena();bot=null;particles=[];shake=0;mapMenu();
    byId("roomStatus").textContent=reason;
  },
  input(){
    const pad=readPad(0);pressed.clear();
    const heldKey=[pad.left,pad.right,pad.down].join();
    const now=performance.now(), edge=Object.entries(pad).some(([k,v])=>v&&!["left","right","down"].includes(k));
    if(heldKey!==this.lastHeld || edge || now-this.lastSent>400){
      this.lastHeld=heldKey;this.lastSent=now;
      this.pending??={};
      for(const [k,v] of Object.entries(pad)){
        if(["left","right","down"].includes(k) || v)this.pending[k]=v;
      }
    }
    if(!this.sending && this.pending){
      const packet=this.pending, session=this.session;this.pending=null;this.sending=true;
      this.request("input",packet,session).catch(()=>{if(this.session===session)this.exit("Falha ao enviar controles.");})
        .finally(()=>{if(this.session===session)this.sending=false;});
    }
  }
};
function onlineFrame(s){
  networkPoints=s.points;
  const prior=scene;wins=s.wins;round=s.round;bot=null;
  if(game.stage!==s.stage)showStage(s.stage);
  game.f=s.fighters.map(f=>({...f,cfg:roster.find(c=>c.id===f.cfg)}));
  game.shots=s.shots.map(p=>({...p,owner:game.f[p.owner]}));
  game.time=s.time;game.tick=s.tick;game.stop=s.stop;game.focusMask=s.focusMask??0;
  if(prior!==s.phase){
    screen(s.phase);const caption="SALA "+onlineRoom.session.code+" · VOCÊ É P"+(onlineRoom.session.side+1);
    if(s.phase==="intro")message(caption,"ROUND "+round,"Os dois usam os controles de P1.");
    if(s.phase==="fight")byId("status").textContent=caption;
    if(["round","victory"].includes(s.phase)){
      resultMessage(s.winner,s.phase==="victory"?"REVANCHE":null);
    }
  }
  if(s.phase==="victory"){
    if(prior!=="victory" && s.points){
      scoreRows(byId("roomScore").tBodies[0],game.f.map((f,i)=>["P"+(i+1)+" · "+f.cfg.name,s.points[i]]));
      byId("roomScore").hidden=false;
    }
    const ready=s.ready[onlineRoom.session.side];byId("next").disabled=ready;
    byId("next").textContent=ready?"Aguardando adversário":"REVANCHE";
  }
  for(const hit of s.impacts){spark(hit);tone(hit.blocked?190:hit.heavy?115:280);}
  hud();
}
