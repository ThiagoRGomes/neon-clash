// O servidor apresenta os pares. Vídeo, áudio, comandos e HUD seguem por WebRTC.
const onlineRoom={
  busy:false,session:null,
  enter(join){
    if(this.busy || this.session)return;
    const status=byId("roomStatus");
    if(!window.RTCPeerConnection || (!join && !byId("stage").captureStream)){
      status.textContent="Este navegador não oferece o streaming necessário. Tente Chrome, Edge ou Firefox.";return;
    }
    this.busy=true;updateMode();status.textContent="Conectando à sala…";
    if(!join && window.AudioContext){
      audio??=new AudioContext();audio.resume().catch(()=>{});
      this.audioOut=audio.createMediaStreamDestination();
    }
    const url=new URL("/signal",location.href);url.protocol=location.protocol==="https:"?"wss:":"ws:";
    const socket=this.socket=new WebSocket(url);
    let queue=Promise.resolve();
    socket.onopen=()=>socket.send(JSON.stringify({type:join?"join":"create",fighter:roster[Number(byId("p1").value)].id,code:byId("roomCode").value.trim()}));
    socket.onmessage=e=>{
      queue=queue.then(()=>this.socket===socket && this.signal(JSON.parse(e.data))).catch(()=>{
        if(this.socket===socket)this.exit("Falha ao negociar a transmissão.");
      });
    };
    socket.onclose=e=>{if(this.socket===socket)this.exit(e.reason||"A conexão com a sala foi encerrada.");};
  },
  async signal(p){
    if(p.type==="error"){this.exit(p.message);return;}
    if(p.type==="room"){
      this.busy=false;this.session={code:p.code,side:p.side};updateMode();
      byId("roomStatus").textContent="Sala "+p.code+" · aguardando o outro jogador";return;
    }
    const host=this.session.side===0;
    if(p.type==="paired"){
      byId("roomStatus").textContent="Sala "+this.session.code+" · conectando a transmissão…";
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
        byId("p2").value=roster.findIndex(f=>f.id===p.fighter);
        const stream=this.stream=byId("stage").captureStream(60);
        if(this.audioOut)stream.addTrack(this.audioOut.stream.getAudioTracks()[0]);
        for(const track of stream.getTracks()){
          if(track.kind==="video")track.contentHint="motion";
          const sender=pc.addTrack(track,stream);
          if(track.kind==="video"){
            const params=sender.getParameters();
            if(params.encodings?.length){
              params.encodings[0].maxBitrate=3500000;
              params.encodings[0].maxFramerate=60;
              params.degradationPreference="maintain-framerate";
              await sender.setParameters(params).catch(()=>{});
            }
          }
        }
        this.bindChannel(pc.createDataChannel("duel"),pc);
        await pc.setLocalDescription(await pc.createOffer());relay({type:"offer",sdp:pc.localDescription.sdp});
      }else{
        pc.ontrack=e=>{
          if(this.pc!==pc)return;
          if("jitterBufferTarget" in e.receiver)e.receiver.jitterBufferTarget=0;
          const video=byId("guestVideo");video.srcObject=e.streams[0];video.muted=!sound;
          video.play().catch(()=>{video.muted=true;video.play().catch(()=>{});});
        };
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
      this.lastView=-Infinity;this.lastPhase="";this.lastInput=-Infinity;this.lastHeld="";
      this.remoteHeld={};this.edges={};this.total=[0,0];
      if(this.session.side===0){tower=null;match();}
      else{byId("guestVideo").hidden=false;screen("intro");message("TRANSMISSÃO","CONECTANDO","");}
    };
    channel.onopen=open;
    channel.onclose=()=>{if(this.pc===pc)this.exit("A transmissão terminou.");};
    channel.onmessage=e=>{
      if(this.pc!==pc || typeof e.data!=="string" || e.data.length>8192)return;
      let p;try{p=JSON.parse(e.data);}catch{return;}
      if(!p)return;
      if(this.session.side===1){if(p.type==="view")this.display(p);return;}
      if(p.type==="ready" && scene==="victory" && p.roundId===this.roundId){this.vote(1);return;}
      if(p.type!=="input" || scene!=="fight" || p.roundId!==this.roundId)return;
      this.lastInput=performance.now();
      for(const k of ["left","right","down"])this.remoteHeld[k]=p.pad?.[k]===true;
      for(const k of ["up","light","heavy","special","super","dash"])if(p.pad?.[k]===true)this.edges[k]=true;
    };
    if(channel.readyState==="open")open();
  },
  send(packet){if(this.channel?.readyState==="open")this.channel.send(JSON.stringify(packet));},
  input(){
    const pad=readPad(0);pressed.clear();
    const state=[pad.left,pad.right,pad.down].join();
    const edge=["up","light","heavy","special","super","dash"].some(k=>pad[k]);
    if(edge || state!==this.lastHeld || performance.now()-this.lastInput>150){
      this.send({type:"input",pad,roundId:this.roundId});this.lastInput=performance.now();this.lastHeld=state;
    }
  },
  pad(){
    if(performance.now()-this.lastInput>600){this.remoteHeld={};this.edges={};}
    const pad={...this.remoteHeld,...this.edges};if(!game.stop)this.edges={};return pad;
  },
  vote(side){
    this.ready[side]=true;
    if(this.session.side===1){this.send({type:"ready",roundId:this.roundId});}
    else if(this.ready.every(Boolean)){
      this.total=livePoints();this.ready=[false,false];match();
    }
    if(scene==="victory" && this.ready[this.session.side]){
      byId("next").disabled=true;byId("next").textContent="Aguardando adversário";
    }
  },
  sync(){
    if(!this.connected || this.session.side!==0)return;
    const changed=scene!==this.lastPhase;
    if(!changed && performance.now()-this.lastView<100)return;
    this.lastView=performance.now();this.lastPhase=scene;
    this.send({type:"view",phase:scene,roundId:this.roundId,round,wins,stage:game.stage,time:game.time,tick:game.tick,
      headline:byId("headline").textContent,points:livePoints(),players:game.f.map(f=>({
        id:f.cfg.id,hp:f.hp,energy:f.energy,haste:f.haste,countUntil:f.countUntil,hitCount:f.hitCount,hitLabel:f.hitLabel
      }))});
  },
  display(p){
    if(!["intro","fight","round","victory"].includes(p.phase) || p.players?.length!==2)return;
    const fighters=p.players.map(f=>({...f,cfg:roster.find(c=>c.id===f.id)}));
    if(fighters.some(f=>!f.cfg))return;
    const changed=scene!==p.phase || this.roundId!==p.roundId;
    this.roundId=p.roundId;wins=p.wins;round=p.round;
    if(changed){
      screen(p.phase);byId("arenaName").textContent=stages.find(s=>s.id===p.stage)?.name||"";
      if(scene==="intro"){this.ready=[false,false];message("SALA "+this.session.code+" · P2",p.headline,"");}
      if(scene==="fight")byId("status").textContent="SALA "+this.session.code+" · P2";
      if(scene==="round" || scene==="victory")message("",p.headline,"",scene==="victory"?"REVANCHE":null);
      if(scene==="victory")this.scoreboard(fighters,p.points);
    }
    hud({f:fighters,time:p.time,tick:p.tick},p.points);
  },
  scoreboard(fighters,points){
    scoreRows(byId("roomScore").tBodies[0],fighters.map((f,i)=>["P"+(i+1)+" · "+f.cfg.name,points[i]]));
    byId("roomScore").hidden=false;
  },
  exit(reason="Você saiu da sala."){
    const pc=this.pc,socket=this.socket;this.pc=null;this.socket=null;
    clearTimeout(this.timeout);this.connected=false;this.session=null;this.busy=false;
    this.channel?.close();pc?.close();socket?.close();this.channel=null;
    this.stream?.getTracks().forEach(t=>t.stop());this.stream=null;
    this.audioOut?.stream.getTracks().forEach(t=>t.stop());this.audioOut=null;
    const video=byId("guestVideo");video.srcObject=null;video.hidden=true;
    game=titleArena();bot=null;particles=[];shake=0;mapMenu();byId("roomStatus").textContent=reason;
  }
};
