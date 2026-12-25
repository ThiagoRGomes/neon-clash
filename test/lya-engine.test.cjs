const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");

const files=["characters/base.js","characters/lya.js","characters/karen.js","engine/physics.js",
  "engine/abilities.js","engine/fight.js","engine/rollback.js","ai/bot.js"];
const math=Object.create(Math);
const {Fight,Bot,RollbackFight,packPad,roster,exuOrigin}=vm.runInNewContext(
  files.map(f=>fs.readFileSync(path.join(__dirname,"..",f),"utf8")).join("\n")+
  "\n;({Fight,Bot,RollbackFight,packPad,roster,exuOrigin})",{Math:math});
const [lya,karen]=roster;

test("Lya lança três cartas de tarô em leque, na diagonal durante o salto",()=>{
  for(const face of [-1,1])for(const jump of [0,80]){
    const g=new Fight(lya,karen),[a,b]=g.f;
    a.x=480;b.x=a.x+face*220;a.y-=jump;
    for(let i=0;i<lya.special.startup;i++){
      g.step([i?{}:{special:true},{}]);
      assert.equal(g.shots.length,0);
    }
    g.step([{},{}]);
    assert.ok(a.cd>0);
    assert.equal(g.shots.length,3);
    const [high,center,low]=g.shots;
    assert.ok(high.vy<center.vy && center.vy<low.vy);
    assert.equal(center.vy,jump?Math.abs(center.v):0);
    for(const shot of g.shots){
      assert.equal(shot.art,"tarot");
      assert.equal(shot.x,center.x);assert.equal(shot.y,center.y);
      assert.ok(shot.v*face>0);
      if(jump)assert.ok(shot.vy>0);
      assert.ok(Math.abs(Math.hypot(shot.v,shot.vy)-lya.special.projectile)<1e-8);
    }
    for(let i=0;i<10;i++)g.step([{},{}]);
    assert.equal(g.shots.length,3);
  }
});

function trident(face=1,jump=0){
  const g=new Fight(lya,karen),[a,b]=g.f;
  a.energy=100;a.x=480;b.x=a.x+face*220;a.y-=jump;
  g.step([{super:true},{}]);
  assert.equal(a.energy,0);
  for(let i=0;i<120 && a.frame<=lya.super.startup;i++){
    assert.equal(g.shots.length,0);
    g.step([{},{}]);
  }
  assert.equal(g.shots.length,1);
  const s=g.shots[0],origin=exuOrigin(a);
  assert.equal(s.art,"exu");
  assert.equal(s.x+s.w/2,origin.x);
  assert.equal(s.y+s.h/2,origin.y);
  assert.ok((origin.x-a.x)*face<0 && origin.y<a.y-a.cfg.height);
  assert.ok(s.v*face>0 && s.vy>0);
  return g;
}

test("o tridente derruba no acerto limpo e respeita a defesa",()=>{
  for(const face of [-1,1])for(const guard of [false,true])for(const jump of [0,75]){
    const g=trident(face,jump),b=g.f[1];
    for(let i=0;i<60 && g.shots.length;i++)g.step([{}, {guard}]);
    assert.equal(g.shots.length,0);
    assert.equal(b.hp,karen.hp-Math.round(lya.super.damage*lya.power*(guard?.16:1)));
    assert.equal(b.state==="fall",!guard);
    assert.equal(b.blockRecoil,guard);
  }
});

test("após o disparo, pular desvia do tridente sem alterar a trajetória",()=>{
  const g=trident(),b=g.f[1],{v,vy}=g.shots[0];
  for(let i=0;i<90 && g.shots.length;i++){
    assert.equal(g.shots[0].v,v);assert.equal(g.shots[0].vy,vy);
    g.step([{},i?{}:{up:true}]);
  }
  assert.equal(g.shots.length,0);
  assert.equal(b.hp,karen.hp);
});

test("a IA usa as cartas e o tridente, e o treino repõe a energia",()=>{
  const g=new Fight(lya,karen,{training:true}),[a,b]=g.f;
  a.x=410;b.x=450;
  math.random=()=>.4;
  const pad=new Bot(2).read(a,b);
  assert.ok(pad.super);
  g.step([pad,{}]);
  assert.equal(a.state,"super");
  assert.equal(a.energy,100);
  const duel=new Fight(lya,karen);
  assert.ok(new Bot(2).read(...duel.f).special);
});

test("rollback das cartas e do tridente com comandos atrasados em ambos os lados",()=>{
  for(const side of [0,1])for(const key of ["special","super"]){
    const pair=side?[karen,lya]:[lya,karen];
    const local=new Fight(...pair),online=new Fight(...pair);
    for(const game of [local,online])game.f[side].energy=100;
    const rb=new RollbackFight(online,1-side);
    const batch=[];
    let seen=false;
    for(let i=0;i<160;i++){
      const pads=[{},{}];
      if(!i)pads[side][key]=true;
      if(i===95)pads[side].up=true;
      local.step(pads);
      assert.ok(rb.step(packPad(pads[1-side])));
      batch.push({n:rb.frame,mask:packPad(pads[side])});
      if(batch.length===8){
        assert.ok(rb.receiveBatch(batch.splice(0)));
        assert.deepEqual(online.f,local.f);
        assert.deepEqual(online.shots,local.shots);
        if(local.shots.length)seen=true;
      }
    }
    assert.ok(seen && rb.corrected>0);
  }
});
