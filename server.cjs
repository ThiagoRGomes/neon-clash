const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {randomBytes} = require("node:crypto");
const {WebSocketServer}=require("ws");
const root = __dirname;
const html = fs.readFileSync(path.join(root,"index.html"),"utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
const core = scripts.filter(p=>p.startsWith("characters/") || ["engine/score.js","engine/stages.js","engine/physics.js","engine/abilities.js","engine/fight.js"].includes(p));
const {Fight, roster, stages, matchPoints} = vm.runInNewContext(core.map(p=>fs.readFileSync(path.join(root,p),"utf8")).join("\n")+"\n;({Fight,roster,stages,matchPoints})");
function publicPngs(directory) {
  const files = [];
  for (const entry of fs.readdirSync(path.join(root, directory), {withFileTypes: true})) {
    const relative = directory + "/" + entry.name;
    if (entry.isDirectory()) files.push(...publicPngs(relative));
    else if (entry.isFile() && entry.name.endsWith(".png")) files.push(relative);
  }
  return files;
}
const publicFiles = new Set(["index.html", "style.css", ...scripts, ...publicPngs("assets")]);
const rooms=new Map(), tokens=new Map();
const keys=["left","right","down","up","light","heavy","special","super","dash"];
function json(res,status,data){res.writeHead(status,{"Content-Type":"application/json","Cache-Control":"no-store"});res.end(JSON.stringify(data));}
function event(res,type,data){res.write("event: "+type+"\ndata: "+JSON.stringify(data)+"\n\n");}
function closeRoom(room,reason){
  if(!rooms.delete(room.code))return;
  for(const p of room.players){
    tokens.delete(p.token);
    p.controls?.close();
    if(p.stream){event(p.stream,"ended",reason);p.stream.end();}
  }
}
function startRound(room){
  room.game=new Fight(...room.players.map(p=>roster[p.pick]));
  room.phase="intro";room.delay=75;room.impacts=[];
  room.players.forEach(p=>{p.pad={};p.edges={};});
}
function startMatch(room){room.points??=[0,0];room.wins=[0,0];room.round=1;room.winner=null;room.players.forEach(p=>p.ready=false);startRound(room);}
function state(room){
  const game=room.game;
  return {phase:room.phase,round:room.round,points:room.points.map((p,i)=>p+(room.phase==="fight"?game.arcadePoints[i]:0)),wins:room.wins,winner:room.winner,ready:room.players.map(p=>p.ready),
    stage:room.stage,time:game.time,tick:game.tick,stop:game.stop,focusMask:game.focusMask,impacts:room.impacts,
    fighters:game.f.map(f=>({...f,cfg:f.cfg.id})),shots:game.shots.map(s=>({...s,owner:game.f.indexOf(s.owner)}))};
}
function advance(room,now){
  if(room.players.some(p=>!p.stream && now-p.created>20000) || now-room.created>3600000 || (!room.game && now-room.created>300000)){
    return closeRoom(room,"A sala expirou.");
  }
  if(room.players.length!==2 || room.players.some(p=>!p.stream))return;
  if(!room.game)startMatch(room);
  if(room.phase==="fight"){
    const pads=room.players.map(p=>{
      if(now-p.lastInput>1200)p.pad={};
      const pad={...p.pad,...p.edges};if(!room.game.stop)p.edges={};return pad;
    });
    room.game.step(pads);room.impacts.push(...room.game.impacts);
    const winner=room.game.result();
    if(winner!==null){
      room.winner=winner;
      room.points=room.points.map((p,i)=>p+room.game.arcadePoints[i]);
      if(winner>=0)room.wins[winner]++;
      room.phase=room.wins.includes(2)?"victory":"round";room.delay=120;
      if(room.phase==="victory")for(const side of [0,1])room.points[side]+=matchPoints(room.wins[side],room.wins[1-side]);
    }
  }else if(room.phase==="intro" && --room.delay<=0){room.phase="fight";}
  else if(room.phase==="round" && --room.delay<=0){if(room.winner>=0)room.round++;startRound(room);}
  if(++room.steps%2===0 || room.inputFrame){
    room.inputFrame=false;
    const snapshot=state(room);
    for(const p of room.players){
      if(p.stream.writableLength>150000)return closeRoom(room,"A conexão ficou lenta demais.");
      event(p.stream,"frame",snapshot);
    }
    room.impacts=[];
  }
}
function acceptInput(p,data){
  if(p.room.phase==="fight"){
    for(const key of keys.slice(0,3))p.pad[key]=data[key]===true;
    for(const key of keys.slice(3))if(data[key]===true)p.edges[key]=true;
    p.room.inputFrame=true;
  }
  p.lastInput=Date.now();
}
async function handle(req,res){
  const url=new URL(req.url,"http://localhost"), route=url.pathname;
  if(route==="/events" && req.method==="GET"){
    const p=tokens.get(url.searchParams.get("session"));
    if(!p || p.stream)return json(res,403,{error:"Sessão indisponível."});
    res.writeHead(200,{"Content-Type":"text/event-stream","Cache-Control":"no-store","X-Accel-Buffering":"no","Connection":"keep-alive"});
    res.write(": conectado\n\n");p.stream=res;
    res.on("close",()=>closeRoom(p.room,"O outro jogador saiu da sala."));
    return;
  }
  if(route.startsWith("/api/") && req.method==="POST"){
    if(req.headers.origin && new URL(req.headers.origin).host!==req.headers.host)return json(res,403,{error:"Origem inválida."});
    let body="";for await(const part of req){body+=part;if(body.length>2048)return json(res,413,{error:"Mensagem grande demais."});}
    const data=JSON.parse(body||"{}");
    if(route==="/api/create" || route==="/api/join"){
      const pick=roster.findIndex(c=>c.id===data.fighter);
      if(pick<0)return json(res,400,{error:"Lutador inválido."});
      let room;
      if(route==="/api/create"){
        if(rooms.size>=100)return json(res,503,{error:"Servidor cheio."});
        let code;do{code=randomBytes(3).toString("hex").toUpperCase();}while(rooms.has(code));
        const stage=stages.find(item=>item.id===data.stage)??stages[0];
        room={code,stage:stage.id,players:[],steps:0,created:Date.now()};rooms.set(code,room);
      }else{
        room=rooms.get(String(data.code).toUpperCase());
        if(!room || room.players.length!==1)return json(res,404,{error:"Sala inexistente ou cheia."});
      }
      const p={token:randomBytes(24).toString("hex"),room,pick,created:Date.now(),pad:{},edges:{},ready:false};
      room.players.push(p);tokens.set(p.token,p);
      return json(res,200,{token:p.token,code:room.code,side:room.players.indexOf(p)});
    }
    const p=tokens.get(req.headers.authorization?.replace(/^Bearer /,""));
    if(!p)return json(res,403,{error:"A sessão terminou."});
    if(route==="/api/input"){
      acceptInput(p,data);
    }else if(route==="/api/rematch" && p.room.phase==="victory"){
      p.ready=true;if(p.room.players.every(q=>q.ready))startMatch(p.room);
    }else if(route==="/api/leave"){closeRoom(p.room,"Um jogador saiu da sala.");}
    else return json(res,400,{error:"Ação indisponível."});
    return json(res,200,{ok:true});
  }
  const file=route==="/"?"index.html":route.slice(1);
  if(req.method!=="GET" || !publicFiles.has(file))return json(res,404,{error:"Não encontrado."});
  const mime={".png":"image/png",".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"};
  res.writeHead(200,{"Content-Type":mime[path.extname(file)],"Referrer-Policy":"no-referrer"});fs.createReadStream(path.join(root,file)).on("error",()=>res.destroy()).pipe(res);
}
const server=http.createServer((req,res)=>handle(req,res).catch(()=>{if(!res.headersSent)json(res,400,{error:"Pedido inválido."});else res.end();}));
const controls=new WebSocketServer({noServer:true,maxPayload:2048,perMessageDeflate:false});
server.on("upgrade",(req,socket,head)=>{
  const origin=req.headers.origin;
  if(req.url!=="/controls" || (origin && !["https://"+req.headers.host,"http://"+req.headers.host].includes(origin)))return socket.destroy();
  controls.handleUpgrade(req,socket,head,ws=>{
    let player;
    const timeout=setTimeout(()=>ws.close(1008),5000);
    ws.on("error",()=>ws.terminate());
    ws.on("close",()=>{clearTimeout(timeout);if(player?.controls===ws)player.controls=null;});
    ws.on("message",(raw,binary)=>{
      let packet;
      try{packet=JSON.parse(raw);}catch{return ws.close(1008);}
      if(binary || !packet || typeof packet!=="object")return ws.close(1008);
      if(!player){
        const p=tokens.get(packet.token);
        if(!p || p.controls)return ws.close(1008);
        player=p;p.controls=ws;clearTimeout(timeout);ws.send("ready");
      }else if(tokens.get(player.token)===player)acceptInput(player,packet);
    });
  });
});
let previous=performance.now(), debt=0;
const timer=setInterval(()=>{
  const now=performance.now();debt+=Math.min(100,now-previous);previous=now;
  while(debt>=1000/60){for(const room of rooms.values())advance(room,Date.now());debt-=1000/60;}
},8);
server.on("close",()=>clearInterval(timer));
server.listen(Number(process.env.PORT??8080),process.env.HOST||"0.0.0.0",()=>console.log("Neon Clash · porta "+server.address().port));
