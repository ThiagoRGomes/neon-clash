const {test}=require("node:test");
const assert=require("node:assert/strict");
const {spawn}=require("node:child_process");
const path=require("node:path");
test("dois clientes entram, controlam lutadores distintos e encerram a sala", {timeout:18000}, async t=>{
  const child=spawn(process.execPath,[path.join(__dirname,"..","server.cjs")],{env:{...process.env,HOST:"127.0.0.1",PORT:"0"},windowsHide:true});
  t.after(()=>child.kill());
  const port=await new Promise((resolve,reject)=>{child.stdout.once("data",d=>resolve(Number(String(d).trim().split(" ").pop())));child.once("error",reject);child.once("exit",()=>reject(Error("Servidor encerrou.")));});
  const base="http://127.0.0.1:"+port;
  async function api(action,body,token){
    const res=await fetch(base+"/api/"+action,{method:"POST",headers:{"Content-Type":"application/json",...(token?{Authorization:"Bearer "+token}:{})},body:JSON.stringify(body)});return [res.status,await res.json()];
  }
  async function stream(session){
    const stop=new AbortController();t.after(()=>stop.abort());
    const res=await fetch(base+"/events?session="+session.token,{signal:stop.signal});
    assert.equal(res.status,200);const reader=res.body.getReader(),decoder=new TextDecoder();let buf="";
    return async function next(predicate){
      while(true){
        const i=buf.indexOf("\n\n");
        if(i>=0){const msg=buf.slice(0,i);buf=buf.slice(i+2);
          const match=/^event: (\w+)\ndata: (.+)$/.exec(msg);if(match){const data=JSON.parse(match[2]);if(predicate(match[1],data))return data;}
        }else{const {value,done}=await reader.read();assert(!done);buf+=decoder.decode(value,{stream:true});}
      }
    };
  }
  const [ok,host]=await api("create",{fighter:"thiago",stage:"augusta"});assert.equal(ok,200);const first=await stream(host);
  assert.equal((await api("join",{fighter:"joao",code:"INVALID"}))[0],404);
  const [,guest]=await api("join",{fighter:"nicolas",code:host.code});const second=await stream(guest);
  assert.equal((await api("join",{fighter:"joao",code:host.code}))[0],404);
  const fighting=(type,s)=>type==="frame"&&s.phase==="fight";const [a,b]=await Promise.all([first(fighting),second(fighting)]);
  assert.deepEqual(a.fighters.map(f=>f.cfg),["thiago","nicolas"]);assert.deepEqual(a.fighters,b.fighters);
  assert.equal(a.stage,"augusta");assert.equal(b.stage,a.stage);
  const socket=new (require("ws"))(base.replace("http:","ws:")+"/controls");
  t.after(()=>socket.terminate());
  await new Promise((resolve,reject)=>{
    socket.once("error",reject);
    socket.once("message",message=>{assert.equal(String(message),"ready");resolve();});
    socket.once("open",()=>socket.send(JSON.stringify({token:guest.token})));
  });
  socket.send(JSON.stringify({special:true}));
  const basketball=(type,s)=>fighting(type,s)&&s.shots.some(p=>p.art==="basket" && p.owner===1);
  const [hostShot,guestShot]=await Promise.all([first(basketball),second(basketball)]);
  assert.deepEqual(hostShot.shots,guestShot.shots);
  assert.equal((await api("input",{left:true},guest.token))[0],200);
  const moved=await first((type,s)=>fighting(type,s)&&s.fighters[1].x<b.fighters[1].x);
  assert.equal(moved.fighters[0].x,a.fighters[0].x);
  await api("input",{right:true},host.token);
  await second((type,s)=>fighting(type,s)&&s.fighters[0].x>a.fighters[0].x);
  await api("leave",{},guest.token);await first(type=>type==="ended");
  assert.equal((await api("input",{},host.token))[0],403);
});
