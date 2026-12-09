const {test}=require("node:test");
const assert=require("node:assert/strict");
const {spawn}=require("node:child_process");
const {once}=require("node:events");
const path=require("node:path");
const WebSocket=require("ws");

test("sala P2P pareia dois jogadores, isola a negociação e termina ao sair",{timeout:15000},async t=>{
  const server=spawn(process.execPath,[path.join(__dirname,"..","server.cjs")],{env:{...process.env,HOST:"127.0.0.1",PORT:"0"},windowsHide:true});
  t.after(()=>server.kill());
  const [line]=await once(server.stdout,"data");
  const base="127.0.0.1:"+String(line).trim().split(" ").pop();
  async function connect(){
    const ws=new WebSocket("ws://"+base+"/signal");
    await once(ws,"open");t.after(()=>ws.terminate());
    const inbox=[],waiters=[];
    ws.on("message",raw=>{
      const packet=JSON.parse(raw);
      if(waiters.length)waiters.shift()(packet);else inbox.push(packet);
    });
    return {ws,send:p=>ws.send(JSON.stringify(p)),next:()=>inbox.length?Promise.resolve(inbox.shift()):new Promise(r=>waiters.push(r))};
  }
  const host=await connect(),guest=await connect(),extra=await connect();
  host.send({type:"create",fighter:"thiago"});
  const room=await host.next();assert.equal(room.side,0);assert.match(room.code,/^[A-F0-9]{6}$/);
  guest.send({type:"join",fighter:"nicolas",code:room.code});
  assert.equal((await guest.next()).side,1);
  assert.equal((await host.next()).fighter,"nicolas");assert.equal((await guest.next()).fighter,"thiago");
  extra.send({type:"join",fighter:"joao",code:room.code});
  assert.equal((await once(extra.ws,"close"))[0],1008);
  for(const [source,target,packet] of [[host,guest,{type:"offer",sdp:"test-offer"}],[guest,host,{type:"answer",sdp:"test-answer"}],[guest,host,{type:"ice",candidate:{candidate:"test-candidate"}}]]){
    source.send(packet);assert.deepEqual(await target.next(),packet);
  }
  guest.send({type:"input",pad:{light:true}});
  assert.equal((await once(guest.ws,"close"))[0],1008);
  assert.equal((await host.next()).type,"error");
  assert.equal((await fetch("http://"+base+"/events")).status,404);
});
