// O canal WebRTC troca comandos numerados por quadro e mensagens de round.
const onlineRoom={
  busy:false,session:null,
  enter(join){
    if(this.busy || this.session)return;
    const status=byId("roomStatus");
    if(!window.RTCPeerConnection){
      status.textContent="Este navegador não oferece a conexão P2P necessária. Tente Chrome, Edge ou Firefox.";return;
    }
    this.busy=true;updateMode();status.textContent="Conectando à sala…";
    const url=new URL("/signal",location.href);url.protocol=location.protocol==="https:"?"wss:":"ws:";
    const socket=this.socket=new WebSocket(url);
    let queue=Promise.resolve();
    socket.onopen=()=>socket.send(JSON.stringify({type:join?"join":"create",code:byId("roomCode").value.trim()}));
    socket.onmessage=e=>{
      queue=queue.then(()=>this.socket===socket && this.signal(JSON.parse(e.data))).catch(()=>{
        if(this.socket===socket)this.exit("Falha ao conectar os jogadores.");
      });
    };
    socket.onclose=e=>{if(this.socket===socket)this.exit(e.reason||"A conexão com a sala foi encerrada.");};
  },
  async signal(p){
    if(p.type==="error"){this.exit(p.message);return;}
    if(p.type==="room"){
      this.busy=false;this.session={code:p.code,side:p.side,picks:[null,null]};showLobby("Aguardando o outro jogador…");
      return;
    }
    const host=this.session.side===0;
    if(p.type==="select"){
      if(this.connected)this.total=livePoints();
      this.session.picks=[null,null];selection();return;
    }
    if(p.type==="picks"){
      this.session.picks=p.picks;
      p.picks.forEach((id,i)=>{if(id)byId("p"+(i+1)).value=roster.findIndex(f=>f.id===id);});
      if(p.picks.every(Boolean)){
        if(host)mapMenu();else showLobby("O anfitrião está escolhendo o cenário…");
      }else if(p.picks[this.session.side])showLobby("Lutador confirmado. Aguardando a escolha do adversário…");
      else refreshPicks();
      return;
    }
    if(p.type==="paired"){
      byId("arenaPick").value=p.stage;
      if(this.connected){match();return;}
      showLobby("Conectando os jogadores…");
      const pc=this.pc=new RTCPeerConnection({iceServers:p.iceServers});
      const socket=this.socket;
      const relay=data=>{if(this.pc===pc && socket.readyState===1)socket.send(JSON.stringify(data));};
      this.timeout=setTimeout(()=>{if(this.pc===pc)this.exit("A conexão P2P expirou. Redes restritas podem precisar de um servidor TURN.");},30000);
      this.candidates=[];
      pc.onicecandidate=e=>{if(e.candidate)relay({type:"ice",candidate:e.candidate.toJSON()});};
      pc.onconnectionstatechange=()=>{
        if(this.pc===pc && pc.connectionState==="failed")this.exit("Conexão P2P perdida. Redes restritas podem precisar de TURN.");
      };
      if(host){
        this.bindChannel(pc.createDataChannel("rollback-v1"),pc);
        await pc.setLocalDescription(await pc.createOffer());relay({type:"offer",sdp:pc.localDescription.sdp});
      }else{
        pc.ondatachannel=e=>this.bindChannel(e.channel,pc);
      }
      return;
    }
    const pc=this.pc;
    if(p.type==="ice"){
      if(pc.remoteDescription)await pc.addIceCandidate(p.candidate);
      else this.candidates.push(p.candidate);
    }else if(p.type==="offer" || p.type==="answer"){
      await pc.setRemoteDescription({type:p.type,sdp:p.sdp});
      for(const c of this.candidates)await pc.addIceCandidate(c);
      this.candidates=[];
      if(!host){
        await pc.setLocalDescription(await pc.createAnswer());
        if(this.pc===pc)this.socket.send(JSON.stringify({type:"answer",sdp:pc.localDescription.sdp}));
      }
    }
  },
  bindChannel(channel,pc){
    this.channel=channel;
    const open=()=>{
      if(this.pc!==pc || this.connected)return;
      clearTimeout(this.timeout);this.connected=true;this.roundId=0;this.ready=[false,false];
      this.total=[0,0];this.peerRound=0;this.ping=null;this.nextPing=0;this.drawCount=0;this.sampleAt=performance.now();
      tower=null;match();
    };
    channel.onopen=open;
    channel.onclose=()=>{if(this.pc===pc)this.exit("A conexão com o adversário terminou.");};
    channel.onmessage=e=>{
      if(this.pc!==pc || typeof e.data!=="string" || e.data.length>8192)return;
      let p;try{p=JSON.parse(e.data);}catch{return;}
      if(!p)return;
      if(p.type==="round" && Number.isInteger(p.id) && p.id>=this.roundId && p.id<=this.roundId+1)this.peerRound=p.id;
      if(p.type==="frame" && p.id===this.roundId){
        if(this.pendingFrames.length>=2*rollbackWindow){this.exit("Sequência de comandos incompatível. Abra outra sala.");return;}
        this.pendingFrames.push(p);
      }
      if(p.type==="vote" && p.id===this.roundId)this.vote(1-this.session.side);
      if(p.type==="ping")this.send({type:"pong",at:p.at});
      if(p.type==="pong" && p.at===this.pingAt)this.ping=Math.round(performance.now()-p.at);
    };
    if(channel.readyState==="open")open();
  },
  send(packet){if(this.channel?.readyState==="open")this.channel.send(JSON.stringify(packet));},
  startRound(){
    this.roundId++;this.ready=[false,false];
    this.pendingFrames=[];this.waitedFrames=0;
    this.rollback=new RollbackFight(game,this.session.side);
    this.send({type:"round",id:this.roundId});
  },
  play(){
    const rb=this.rollback,now=performance.now();
    if(this.pendingFrames.length){
      if(!rb.receiveBatch(this.pendingFrames)){this.exit("Sequência de comandos incompatível. Abra outra sala.");return;}
      this.pendingFrames.length=0;
    }
    if(now>=this.nextPing){
      const fps=Math.round(this.drawCount*1000/Math.max(1,now-this.sampleAt));
      this.drawCount=0;this.sampleAt=now;
      this.nextPing=now+1000;this.pingAt=now;this.send({type:"ping",at:now});
      byId("status").textContent="P"+(this.session.side+1)+" · "+(this.ping===null?"Medindo ping":this.ping+" ms")+" · "+fps+" FPS · "+rb.corrected+" quadros recalculados · "+this.waitedFrames+" em espera";
    }
    if(this.peerRound>=this.roundId && rb.canStep){
      const mask=packPad(readPad(0));
      if(!game.stop)pressed.clear();
      rb.step(mask);this.send({type:"frame",id:this.roundId,n:rb.frame,mask});
    }else if(this.peerRound>=this.roundId && rb.result===null)this.waitedFrames++;
    for(const hit of rb.impacts){spark(hit);tone(hit.blocked?190:hit.heavy?115:280);}
    rb.impacts.length=0;hud();
    if(rb.result!==null)finish(rb.result);
  },
  vote(side){
    if(this.ready[side])return;
    this.ready[side]=true;
    if(side===this.session.side){
      byId("change").disabled=true;
      this.send({type:"vote",id:this.roundId});byId("next").disabled=true;byId("next").textContent="Aguardando adversário";
    }
    if(this.ready.every(Boolean) && scene==="victory"){
      this.total=livePoints();match();
    }
  },
  changeFighters(){
    if(scene!=="victory" || this.ready[this.session.side])return;
    byId("next").disabled=true;byId("change").disabled=true;
    this.socket.send(JSON.stringify({type:"reselect",round:this.roundId}));
  },
  scoreboard(fighters,points){
    scoreRows(byId("roomScore").tBodies[0],fighters.map((f,i)=>["P"+(i+1)+" · "+f.cfg.name,points[i]]));
    byId("roomScore").hidden=false;
  },
  exit(reason="Você saiu da sala."){
    const pc=this.pc,socket=this.socket;this.pc=null;this.socket=null;
    clearTimeout(this.timeout);this.connected=false;this.session=null;this.busy=false;
    this.channel?.close();pc?.close();socket?.close();this.channel=null;
    this.rollback=null;
    game=titleArena();bot=null;particles=[];shake=0;showLobby(reason);
  }
};
