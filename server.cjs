const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const {randomBytes,createHmac} = require("node:crypto");
const {WebSocketServer}=require("ws");
const root = __dirname;
const html = fs.readFileSync(path.join(root,"index.html"),"utf8");
const scripts = [...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]);
function publicPngs(directory) {
  const files = [];
  for (const entry of fs.readdirSync(path.join(root, directory), {withFileTypes: true})) {
    const relative = directory + "/" + entry.name;
    if (entry.isDirectory()) files.push(...publicPngs(relative));
    else if (entry.isFile() && entry.name.endsWith(".png")) files.push(relative);
  }
  return files;
}
const manifestPath=path.join(root,"webp/manifest.json");
let assets;
function refreshAssets(){
  const stamp=fs.statSync(manifestPath).mtimeMs;
  if(assets?.stamp===stamp)return;
  const publicFiles=new Set(["index.html","style.css","mobile.css",...scripts,...publicPngs("assets")]);
  const images={},immutable=new Set();
  for(const [png,{url}] of Object.entries(JSON.parse(fs.readFileSync(manifestPath,"utf8")))){
    if(!publicFiles.has(png))continue;
    images[png]=url;
    publicFiles.add(url.split("?")[0]);
    immutable.add("/"+url);
  }
  assets={stamp,publicFiles,images,immutable,urls:JSON.stringify(images).replaceAll("<","\\u003c")};
}
refreshAssets();
async function handle(req,res){
  const route=new URL(req.url,"http://localhost").pathname;
  const file=route==="/"?"index.html":route.slice(1);
  // Ao reabrir o jogo após gerar sprites, atualiza também a lista de arquivos permitidos.
  if(file==="index.html")refreshAssets();
  const {publicFiles,images,immutable,urls}=assets;
  if(req.method!=="GET" || !publicFiles.has(file))return res.writeHead(404).end();
  const mime={".png":"image/png",".html":"text/html; charset=utf-8",".js":"text/javascript; charset=utf-8",".css":"text/css; charset=utf-8"};
  mime[".webp"]="image/webp";
  const cache=immutable.has(req.url)?"public, max-age=31536000, immutable":"no-cache";
  res.writeHead(200,{"Content-Type":mime[path.extname(file)],"Referrer-Policy":"no-referrer","Cache-Control":cache});
  // Read the current layout with the scripts instead of retaining stale preview styles.
  if(file==="index.html" || file.endsWith(".css")){
    const source=await fs.promises.readFile(path.join(root,file),"utf8");
    return res.end(file==="index.html"
      ?source.replace("</head>","<script>window.imageUrls="+urls+"</script></head>")
      :source.replaceAll("assets/menu/rivais.png",images["assets/menu/rivais.png"]));
  }
  fs.createReadStream(path.join(root,file)).on("error",()=>res.destroy()).pipe(res);
}
const server=http.createServer((req,res)=>handle(req,res).catch(()=>{if(!res.headersSent)res.writeHead(400).end();else res.end();}));

const rooms=new Map();
const fighters=new Set(scripts.filter(p=>p.startsWith("characters/") && !p.endsWith("/base.js")).map(p=>path.basename(p,".js")));
const signaling=new WebSocketServer({noServer:true,maxPayload:65536,perMessageDeflate:false});
server.on("upgrade",(req,socket,head)=>{
  const origin=req.headers.origin;
  if(req.url!=="/signal" || (origin && !["https://"+req.headers.host,"http://"+req.headers.host].includes(origin)))return socket.destroy();
  signaling.handleUpgrade(req,socket,head,ws=>signaling.emit("connection",ws));
});
function iceServers(){
  const servers=[{urls:"stun:stun.l.google.com:19302"}];
  const urls=(process.env.TURN_URLS||"").split(",").map(s=>s.trim()).filter(s=>/^turns?:/.test(s));
  if(urls.length && process.env.TURN_SECRET){
    const username=Math.floor(Date.now()/1000+7200)+":"+randomBytes(8).toString("hex");
    servers.push({urls,username,credential:createHmac("sha1",process.env.TURN_SECRET).update(username).digest("base64")});
  }
  return servers;
}
function send(ws,data){if(ws.readyState===1)ws.send(JSON.stringify(data));}
signaling.on("connection",ws=>{
  let room,peer,side;
  const expire=setTimeout(()=>ws.close(1000,"Sala expirada."),300000);
  ws.alive=true;
  ws.on("pong",()=>{ws.alive=true;});
  ws.on("error",()=>ws.terminate());
  ws.on("close",()=>{
    clearTimeout(expire);
    if(room && rooms.delete(room.code)){
      const other=room.players[1-side];
      if(other){send(other,{type:"error",message:"O outro jogador saiu da sala."});other.close();}
    }
  });
  ws.on("message",(raw,binary)=>{
    let p;
    try{p=JSON.parse(raw);}catch{return ws.close(1008);}
    if(binary || !p || typeof p!=="object")return ws.close(1008);
    if(!room){
      if(p.type==="create" && rooms.size<100){
        let code;do{code=randomBytes(3).toString("hex").toUpperCase();}while(rooms.has(code));
        room={code,players:[ws],picks:[null,null],started:false};rooms.set(code,room);side=0;
        send(ws,{type:"room",code,side});return;
      }
      const target=rooms.get(String(p.code).toUpperCase());
      if(p.type!=="join" || !target || target.players.length!==1)return ws.close(1008,"Sala inexistente, cheia ou indisponível.");
      room=target;side=1;peer=room.players[0];room.players.push(ws);
      clearTimeout(expire);peer.emit("paired");
      send(ws,{type:"room",code:room.code,side});
      for(const player of room.players)send(player,{type:"select"});
      return;
    }
    peer=room.players[1-side];
    if(!peer)return ws.close(1008);
    if(p.type==="finished" || p.type==="reselect"){
      if(!room.started || !Number.isSafeInteger(p.round) || p.round<1)return;
      room.finished??=[0,0];
      if(p.type==="finished")room.finished[side]=Math.max(room.finished[side],p.round);
      else if(room.finished[side]===p.round)room.reselect=p.round;
      if(room.reselect && room.finished.every(n=>n===room.reselect)){
        room.started=false;room.finished=null;room.reselect=null;room.picks=[null,null];
        for(const player of room.players)send(player,{type:"select"});
      }
      return;
    }
    if(p.type==="pick" || p.type==="stage"){
      if(room.started)return;
      if(p.type==="pick" && !room.picks[side] && fighters.has(p.fighter)){
        room.picks[side]=p.fighter;
        for(const player of room.players)send(player,{type:"picks",picks:room.picks});
      }
      if(p.type==="stage" && side===0 && room.picks.every(Boolean) && typeof p.stage==="string" && /^[a-z0-9-]+$/.test(p.stage) && assets.publicFiles.has("assets/cenarios/"+p.stage+".png")){
        room.started=true;
        for(const player of room.players)send(player,{type:"paired",stage:p.stage,iceServers:iceServers()});
      }
      return;
    }
    if(!room.started)return;
    if((p.type===(side?"answer":"offer")) && typeof p.sdp==="string")send(peer,{type:p.type,sdp:p.sdp});
    else if(p.type==="ice" && typeof p.candidate?.candidate==="string")send(peer,{type:"ice",candidate:p.candidate});
    else ws.close(1008);
  });
  ws.once("paired",()=>clearTimeout(expire));
});
const heartbeat=setInterval(()=>{for(const ws of signaling.clients){
  if(!ws.alive){ws.terminate();continue;}ws.alive=false;ws.ping();
}},30000);
server.on("close",()=>clearInterval(heartbeat));
server.listen(Number(process.env.PORT??8080),process.env.HOST||"0.0.0.0",()=>console.log("Neon Clash · porta "+server.address().port));
