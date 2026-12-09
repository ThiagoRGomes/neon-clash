const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const path=require("node:path");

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
