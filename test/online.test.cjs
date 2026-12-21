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
  const banner=require("../webp/manifest.json")["assets/menu/rivais.png"].url;
  const image=await fetch("http://"+base+"/"+banner);
  assert.equal(image.headers.get("content-type"),"image/webp");
  assert.match(image.headers.get("cache-control"),/max-age=31536000, immutable/);
  await image.arrayBuffer();
  const page=await fetch("http://"+base);
  assert.equal(page.headers.get("cache-control"),"no-cache");
  assert.ok((await page.text()).includes(banner));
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
  host.send({type:"create"});
  const room=await host.next();assert.equal(room.side,0);assert.match(room.code,/^[A-F0-9]{6}$/);
  guest.send({type:"join",code:room.code});
  assert.equal((await guest.next()).side,1);
  assert.equal((await host.next()).type,"select");assert.equal((await guest.next()).type,"select");
  host.send({type:"stage",stage:"laje"}); // A seleção ainda está aberta.
  guest.send({type:"pick",fighter:"nicolas"});
  for(const player of [host,guest])assert.deepEqual((await player.next()).picks,[null,"nicolas"]);
  guest.send({type:"pick",fighter:"joao"}); // Escolha já confirmada.
  host.send({type:"pick",fighter:"thiago"});
  for(const player of [host,guest])assert.deepEqual((await player.next()).picks,["thiago","nicolas"]);
  guest.send({type:"stage",stage:"laje"});
  host.send({type:"stage",stage:"augusta"});
  for(const player of [host,guest]){
    const start=await player.next();assert.equal(start.type,"paired");assert.equal(start.stage,"augusta");
  }
  // A escolha atrasada não pode encerrar a sala já pareada.
  guest.send({type:"stage",stage:"laje"});
  guest.send({type:"ice",candidate:{candidate:"after-selection"}});
  assert.deepEqual(await host.next(),{type:"ice",candidate:{candidate:"after-selection"}});
  extra.send({type:"join",fighter:"joao",code:room.code});
  assert.equal((await once(extra.ws,"close"))[0],1008);
  for(const [source,target,packet] of [[host,guest,{type:"offer",sdp:"test-offer"}],[guest,host,{type:"answer",sdp:"test-answer"}],[guest,host,{type:"ice",candidate:{candidate:"test-candidate"}}]]){
    source.send(packet);assert.deepEqual(await target.next(),packet);
  }
  guest.send({type:"finished",round:3});
  guest.send({type:"reselect",round:3});
  host.send({type:"finished",round:3});
  for(const player of [host,guest])assert.equal((await player.next()).type,"select");
  host.send({type:"pick",fighter:"andre"});
  for(const player of [host,guest])assert.deepEqual((await player.next()).picks,["andre",null]);
  guest.send({type:"pick",fighter:"bruno"});
  for(const player of [host,guest])assert.deepEqual((await player.next()).picks,["andre","bruno"]);
  host.send({type:"stage",stage:"laje"});
  for(const player of [host,guest])assert.equal((await player.next()).stage,"laje");
  guest.send({type:"input",pad:{light:true}});
  assert.equal((await once(guest.ws,"close"))[0],1008);
  assert.equal((await host.next()).type,"error");
  assert.equal((await fetch("http://"+base+"/events")).status,404);
});
