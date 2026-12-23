const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");

const files=["characters/base.js","characters/lya.js","characters/karen.js","engine/physics.js",
  "engine/abilities.js","engine/fight.js","engine/rollback.js","ai/bot.js"];
const math=Object.create(Math);
const {Fight,Bot,RollbackFight,packPad,roster}=vm.runInNewContext(
  files.map(f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8")).join("\n")+
  "\n;({Fight,Bot,RollbackFight,packPad,roster})",{Math:math});
const [lya,karen]=roster;
const abilities={super:true,special:true};

test("Lya ignora poder e especial no treino e pode atacar normalmente",()=>{
  const game=new Fight(lya,karen,{training:true}),[a,b]=game.f;
  assert.equal(a.energy,0);
  assert.equal(b.energy,100);
  a.x=410;b.x=450;
  game.step([abilities,{}]);
  assert.equal(a.move,null);
  game.step([{...abilities,light:true},{}]);
  assert.equal(a.state,"light");
  for(let i=0;i<12;i++)game.step([{},{}]);
  assert.ok(b.hp<karen.hp);
  assert.equal(a.cd,0);
  assert.equal(a.energy,0);
  assert.equal(b.energy,100);
  assert.equal(game.focusMask,0);
});

test("IA da Lya usa golpes básicos mesmo nas decisões de poder e especial",()=>{
  const [a,b]=new Fight(lya,karen).f;
  a.x=410;b.x=450;
  math.random=()=>.4;
  for(const energy of [0,100]){
    a.energy=energy;
    const pad=new Bot(2).read(a,b);
    assert.ok(pad.light);
    assert.ok(!pad.special && !pad.super);
  }
});

test("rollback ressimula os comandos da Lya nos dois lados sem carregar especial",()=>{
  for(const side of [0,1]){
    const pair=side?[karen,lya]:[lya,karen];
    const local=new Fight(...pair),online=new Fight(...pair);
    for(const game of [local,online]){game.f[0].x=410;game.f[1].x=450;}
    const rb=new RollbackFight(online,1-side);
    for(const attack of [side,1-side]){
      for(let i=0;i<45;i++){
        const pads=[{},{}];
        pads[side]={...abilities};
        if(!i)pads[attack].light=true;
        local.step(pads);
        assert.ok(rb.step(packPad(pads[1-side])));
        assert.ok(rb.receive(rb.frame,packPad(pads[side])));
      }
    }
    assert.ok(rb.corrected>0);
    assert.deepEqual(online.f,local.f);
    assert.equal(online.f[side].energy,0);
    assert.ok(online.f[1-side].energy>0);
  }
});
