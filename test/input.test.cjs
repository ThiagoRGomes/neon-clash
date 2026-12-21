const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const path=require("node:path");

test("dash por toque duplo respeita remapeamento, direção, pausa e jogador",()=>{
  const source=fs.readFileSync(path.join(__dirname,"../engine/input.js"),"utf8");
  const input=vm.runInNewContext(source+"\n;({keyboardDirection,readPad,bindings,clearPad,pressed})",{
    byId:()=>({value:"local"}),localStorage:{getItem:()=>null}
  });
  input.bindings[0].left="KeyQ";
  function tap(key,t,duration=40){
    input.keyboardDirection(key,true,t);
    input.keyboardDirection(key,false,t+duration);
  }
  tap("KeyQ",0);tap("ArrowRight",50);
  assert.equal(input.readPad(0).dash,false);
  tap("KeyQ",100);tap("ArrowRight",170);
  for(const [i,side] of [[0,"left"],[1,"right"]]){
    assert.equal(input.readPad(i).dash,true);
    assert.equal(input.readPad(i)[side],true);
  }
  input.pressed.clear();
  tap("KeyQ",300);tap("KeyD",400);tap("KeyD",700,190);tap("KeyD",910);
  assert.equal(input.readPad(0).dash,false);
  input.clearPad();tap("KeyD",1000);
  assert.equal(input.readPad(0).dash,false);
});

test("controle reconhece dois toques no direcional ou no analógico, sem misturar teclado",()=>{
  const source=fs.readFileSync(path.join(__dirname,"../engine/input.js"),"utf8");
  let time=0;
  const pad={id:"controle",index:0,connected:true,mapping:"standard",axes:[0,0],
    buttons:Array.from({length:17},()=>({pressed:false}))};
  const input=vm.runInNewContext(source+"\n;({keyboardDirection,pollControllers,readPad,clearPad})",{
    navigator:{getGamepads:()=>[pad]},scene:"fight",performance:{now:()=>time},
    byId:()=>({value:"cpu"}),refreshLocalSources(){},localStorage:{getItem:()=>null}
  });
  function poll(){time+=40;input.pollControllers();return input.readPad(0);}
  input.keyboardDirection("KeyA",true,0);input.keyboardDirection("KeyA",false,20);
  pad.buttons[14].pressed=true;
  assert.equal(poll().dash,false);
  assert.equal(poll().dash,false);
  pad.buttons[14].pressed=false;poll();
  pad.buttons[14].pressed=true;
  assert.equal(poll().dash,true);
  pad.buttons[14].pressed=false;input.clearPad();poll();
  pad.axes[0]=1;poll();pad.axes[0]=0;poll();pad.axes[0]=1;
  assert.equal(poll().dash,true);
});

test("controle físico e cópia virtual não acionam os dois lutadores por padrão",()=>{
  const devices=["Wireless Controller","Virtual Controller"].map((id,index)=>({
    id,index,mapping:"standard",connected:true,axes:[0,0],
    buttons:Array.from({length:17},()=>({pressed:false}))
  }));
  const mode={value:"local"};
  const source=fs.readFileSync(path.join(__dirname,"../engine/input.js"),"utf8");
  const input=vm.runInNewContext(source+"\n;({pollControllers,readPad,localSources,deviceKey,clearPad})",{
    navigator:{getGamepads:()=>devices},scene:"fight",byId:()=>mode,refreshLocalSources(){},
    localStorage:{getItem:()=>null}
  });
  const hits=()=>{input.pollControllers();return [0,1].map(i=>input.readPad(i).light)};
  devices.forEach(d=>d.buttons[2].pressed=true);
  assert.deepEqual(hits(),[true,false]);
  devices.forEach(d=>d.buttons[2].pressed=false);input.clearPad();hits();
  input.localSources.splice(0,2,"keyboard",input.deviceKey(devices[0]));
  devices[0].buttons[2].pressed=true;
  assert.deepEqual(hits(),[false,true]);
  devices.splice(1);devices[0].buttons[2].pressed=false;input.clearPad();hits();
  mode.value="cpu";hits();devices[0].buttons[2].pressed=true;
  assert.deepEqual(hits(),[true,false]);
  devices[0].buttons[4].pressed=true;input.pollControllers();
  assert.equal(input.readPad(0).guard,true);
  devices[0].buttons[4].pressed=false;input.pollControllers();
  assert.equal(input.readPad(0).guard,false);
});
