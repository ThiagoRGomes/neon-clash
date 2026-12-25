const {test}=require("node:test");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const fs=require("node:fs");
const path=require("node:path");
const root=path.join(__dirname,"..");
const html=fs.readFileSync(path.join(root,"index.html"),"utf8");
const scripts=[...html.matchAll(/<script src="([^"]+)"/g)].map(m=>m[1]).filter(p=>p.startsWith("characters/")||["engine/score.js","engine/stages.js","engine/physics.js","engine/abilities.js","engine/fight.js","engine/rollback.js","ai/bot.js","ai/tower.js","ui/camera.js"].includes(p));
const {roster,Fight,RollbackFight,packPad,unpackPad,Tower,uppercutPose,fightCamera,specialCamera}=vm.runInNewContext(scripts.map(p=>fs.readFileSync(path.join(root,p),"utf8")).join("\n")+"\n;({roster,Fight,RollbackFight,packPad,unpackPad,Tower,uppercutPose,fightCamera,specialCamera})");
test("todo o elenco segue a curva de dash de Thiago nos dois sentidos e lados",()=>{
  const steps=[2,2,3,3,4,5,6,7,8,9,10,9,8,7,6,5,4,3,3,2,2];
  for(const cfg of roster)for(const i of [0,1])for(const dir of [-1,1]){
    const g=new Fight(cfg,cfg),f=g.f[i];
    g.f[0].x=360;g.f[1].x=600;
    const start=f.x, face=f.face;
    if(cfg.id==="andre" && i===1)f.haste=60;
    const pads=[{},{}];
    pads[i]={dash:true,left:dir<0,right:dir>0};
    let x=start;
    for(let n=0;n<steps.length;n++){
      g.step(n?[{},{}]:pads);
      x+=dir*steps[n];
      assert.equal(f.x,x,cfg.id+" quadro "+n);
      assert.equal(f.state,"dash");
      assert.equal(f.face,face);
      assert.equal(f.dash,20-n);
      assert.equal(f.dashCd,27-n);
    }
    assert.equal(f.x,start+dir*108);
    g.step([{},{}]);assert.equal(f.state,"idle");
  }
});
test("os quadros de esquiva cobrem exatamente a duração do dash",()=>{
  for(const cfg of roster)for(const sprite of [cfg.sprite,cfg.boostedSprite]){
    if(!sprite)continue;
    assert.ok(sprite.roll?.src && fs.existsSync(path.join(root,sprite.roll.src)),cfg.id);
    assert.equal(sprite.roll.frames.filter(frame=>frame.rect).length,6,cfg.id);
    let previous=0;
    for(const frame of sprite.roll.frames){
      assert.ok(frame.until>previous,cfg.id);
      previous=frame.until;
    }
    assert.equal(previous,21,cfg.id);
    if(sprite.roll.retreat){
      assert.equal(sprite.roll.retreat.length,previous,cfg.id);
      for(const index of sprite.roll.retreat)assert.ok(sprite.roll.frames[index],cfg.id);
    }
  }
});
test("rollback reproduz o dash inteiro após receber o comando remoto atrasado",()=>{
  for(const cfg of roster)for(const side of [0,1])for(const dir of [-1,1]){
    const game=new Fight(cfg,cfg),peer=new Fight(cfg,cfg);
    const rb=new RollbackFight(peer,1-side);
    const batch=[];
    for(let n=1;n<=28;n++){
      const pads=[{},{}];
      if(n===1)pads[side]={dash:true,left:dir<0,right:dir>0};
      game.step(pads);
      assert.ok(rb.step(0));
      batch.push({n,mask:packPad(pads[side])});
      if(n%7===0){
        assert.ok(rb.receiveBatch(batch.splice(0)));
        assert.deepEqual(peer.f,game.f,cfg.id);
      }
    }
    assert.ok(rb.corrected>0);
  }
});
test("o pato gigante marca a posição uma vez e pode ser evitado",()=>{
  const cfg=roster.find(c=>c.id==="luca"),g=new Fight(cfg,cfg),[f,t]=g.f;
  f.energy=100;g.step([{super:true},{}]);
  while(!g.shots.length)g.step([{},{}]);
  const x=g.shots[0].x;
  assert.equal(x+g.shots[0].w/2,t.x);
  for(let i=0;i<64;i++){
    g.step([{}, {left:true}]);
    if(g.shots.length)assert.equal(g.shots[0].x,x);
  }
  assert.equal(t.hp,cfg.hp);
});
test("soco transformado derruba em acerto e abre a guarda sem queda",()=>{
  const cfg=roster.find(c=>c.id==="jose");
  for(const guard of [false,true]){
    const g=new Fight(cfg,cfg),[f,t]=g.f;f.x=400;t.x=445;f.energy=100;
    g.step([{super:true},{}]);while(f.move)g.step([{},{}]);
    assert(f.strength>0);assert.equal(t.hp,cfg.hp);
    g.step([{light:true},{guard}]);while(!g.impacts.length && f.move)g.step([{}, {guard}]);
    assert(g.impacts.length);assert.equal(t.state==="fall",!guard);assert.equal(t.guard,false);
    if(guard){assert(t.stun>5);assert.equal(t.blockRecoil,false);}
    for(let n=0;n<400;n++)g.step([{},{}]);
    assert.equal(f.strength,0);
  }
});
test("pontuação de round distingue perfect, dano mínimo e empate e só paga uma vez",()=>{
  for(const [lost,expected] of [[0,4000],[1,990]]){
    const game=new Fight(roster[0],roster[0]);
    game.time=1;game.f[0].hp-=lost;game.f[1].hp=1;
    game.step([{},{}]);assert.equal(game.winner,0);
    assert.equal(game.arcadePoints[0],expected);
    game.step([{},{}]);assert.equal(game.arcadePoints[0],expected);
  }
  const draw=new Fight(roster[0],roster[0]);
  draw.time=1;draw.step([{},{}]);assert.equal(draw.winner,-1);
  assert.deepEqual(Array.from(draw.arcadePoints),[0,0]);
});
test("pulos do elenco mantêm o enquadramento do chão ao ápice e à aterrissagem",()=>{
  for(const cfg of roster)for(const [x1,x2] of [[480,540],[28,138],[932,780],[28,458]]){
    const game=new Fight(cfg,roster[0]),[a,b]=game.f;
    a.x=x1;b.x=x2;
    const floor=a.y;
    const camera=fightCamera(a,b);
    for(let tick=0;tick<55;tick++){
      game.step([{up:tick===0},{}]);
      assert.deepEqual(fightCamera(a,b),camera);
      assert(a.y-a.cfg.height>=18);
    }
    assert.equal(a.y,floor);
  }
});
test("câmera acompanha a dupla e limita o recuo sem arrastar o rival",()=>{
  for(const direction of [-1,1]){
    const game=new Fight(roster[0],roster[1]), [a,b]=game.f;
    a.x=480;b.x=480-direction*260;
    const start=fightCamera(a,b),idleX=b.x;
    for(let i=0;i<155;i++){
      game.step([{left:direction<0,right:direction>0},{}]);
      const camera=fightCamera(a,b);
      assert.equal(camera.zoom,start.zoom);
      for(const fighter of [a,b]){
        const screenX=(fighter.x-camera.x)*camera.zoom;
        assert(screenX>=24 && screenX<=936);
      }
    }
    assert.equal(b.x,idleX);
    assert.equal(Math.abs(a.x-b.x),430);
    assert.notEqual(fightCamera(a,b).x,start.x);
  }
});
test("uppercut usa escala fixa por desenho e mantém o pé dianteiro no chão",()=>{
  for(const cfg of roster){
    for(const face of [-1,1]){
      const game=new Fight(cfg,cfg), [f,target]=game.f;
      f.x=400;target.x=400+100*face;
      const footPositions=new Set(), seen=new Set();
      for(let tick=0;tick<40;tick++){
        game.step([tick===0?{down:true,light:true}:{},{}]);
        assert.equal(f.x,400);
        if(!f.move)continue;
        const p=uppercutPose(f);
        if(!cfg.sprite.upperSheet){
          assert(Number.isFinite(p.x) && Number.isFinite(p.y));
          continue;
        }
        const drawing=cfg.sprite.upperSheet.frames.find(item=>item.rect===p.rect);
        const sheet=cfg.sprite.upperSheet;
        const scale=cfg.height/(sheet.referenceHeight??sheet.frames[1].rect[3]);
        if(cfg.id==="karen" && drawing===sheet.frames[0]){
          const crouched=cfg.height*cfg.sprite.crouch[3]/cfg.sprite.stand[3];
          assert(Math.abs(p.height-crouched)<1e-8);
        }
        seen.add(drawing);
        assert(Math.abs(p.height/p.rect[3]-scale)<1e-10);
        footPositions.add(Math.round((p.left+drawing.foot*scale)*1000));
      }
      if(cfg.sprite.upperSheet){
        assert.equal(seen.size,3);
        assert.equal(footPositions.size,1);
      }
    }
  }
});
test("deslocamento horizontal contínuo ao pular e socar no ar",()=>{
  for(const cfg of roster)for(const dir of [-1,1]){
    const game=new Fight(cfg,cfg),[a,b]=game.f;
    a.x=480;b.x=a.x-dir*180;
    for(let tick=0;tick<50;tick++){
      const old=a.x, speed=(tick===2 || a.y<302)?cfg.airSpeed:cfg.speed;
      game.step([{left:dir===-1,right:dir===1,up:tick===2,light:tick===10},{}]);
      assert(Math.abs(a.x-old-dir*speed)<1e-8);
    }
  }
});
test("contato não arrasta quem está parado, em ambos os lados e cantos",()=>{
  for(const side of [-1,1])for(const index of [0,1])for(const x of [400,side===1?932:28]){
    const g=new Fight(roster[0],roster[2]);const mover=g.f[index], target=g.f[1-index],gap=(mover.cfg.width+target.cfg.width)/2;
    target.x=x;mover.x=x-side*(gap+16);
    for(let i=0;i<80;i++){const pads=[{},{}];pads[index][side>0?"right":"left"]=true;g.step(pads);assert.equal(target.x,x);}
    assert.equal(Math.abs(mover.x-target.x),gap);
  }
});
test("aproximação simultânea e passagem por cima",()=>{
  const g=new Fight(roster[0],roster[0]);g.f[0].x=400;g.f[1].x=450;
  for(let i=0;i<30;i++)g.step([{right:true},{left:true}]);
  assert.equal((g.f[0].x+g.f[1].x)/2,425);
  g.f[0].y-=180;g.f[0].x=g.f[1].x-1;g.step([{right:true},{}]);assert(g.f[0].x>g.f[1].x);
});
test("cada torre percorre o restante do elenco e reduz o tempo de reação por andar",()=>{
  for(const player of roster){const tower=new Tower(player);assert.equal(new Set(tower.opponents).size,roster.length-1);assert(!tower.opponents.includes(player));let delay=Infinity;
    for(;tower.floor<tower.opponents.length;tower.floor++){assert(tower.opponent);assert(tower.createBot().delay<delay);delay=tower.createBot().delay;assert.equal(tower.last,tower.floor===roster.length-2);}
  }
});

test("a torre pontua uma vez por andar, inclusive o último",()=>{
  const tower=new Tower(roster[0]);
  for(let i=0;i<tower.opponents.length;i++){
    tower.floor=i;
    const scores=i%2?[2,1]:[2,0];
    tower.recordWin([1,2]);
    tower.recordWin(scores);
    tower.recordWin(scores);
    assert.equal(tower.results.length,i+1);
    assert.equal(tower.results[i].opponent,tower.opponents[i]);
  }
  assert(tower.last);
  assert.equal(tower.score,tower.results.reduce((n,_,i)=>n+(i%2?700:900),0));
});

test("queda forte, defesa, recuperação e K.O. em todos os lutadores",()=>{
  for(const cfg of roster){
    for(const [action, blocked, lethal, shouldFall] of [
      [{down:true,light:true},false,false,true], [{super:true},false,false,true],
      [{heavy:true},true,false,false], [{light:true},false,false,false],
      [{light:true},false,true,true]
    ]){
      const game=new Fight(cfg,cfg), [attacker,target]=game.f;
      attacker.x=410;target.x=410+cfg.width+2;attacker.energy=100;
      if(action.super && (!cfg.super || ["energyDrink","transform"].includes(cfg.super.effect)))continue;
      if(lethal)target.hp=1;
      const hp=target.hp, states=new Set();
      for(let frame=0;frame<250;frame++){
        game.step([frame===0?action:{}, blocked?{guard:true}:{}]);
        states.add(target.state);
      }
      assert(target.hp<hp,cfg.id+" deve receber o golpe");
      assert.equal(states.has("fall"),shouldFall,cfg.id);
      if(lethal){
        assert.equal(game.result(),0);assert.equal(target.state,"defeat");assert.equal(attacker.state,"win");
      }else if(shouldFall){
        assert(states.has("down") && states.has("rise"));assert.equal(target.state,"idle");
      }
    }
  }
});

test("uppercut acerta de perto nos dois sentidos sem acertar de longe",()=>{
  for(const cfg of roster)for(const face of [1,-1])for(const gap of [2,8,23,29,85]){
    const game=new Fight(cfg,cfg),[attacker,target]=game.f;
    attacker.x=480;target.x=attacker.x+face*(cfg.width+gap);
    let impacts=0;
    for(let frame=0;frame<65;frame++){
      game.step([frame===0?{light:true,down:true}:{},{}]);
      impacts+=game.impacts.length;
    }
    assert.equal(impacts,gap===85?0:1,cfg.name+" a "+gap+" px, direção "+face);
  }
});

test("poderes e especiais disponíveis resolvem as etapas dos dois lados",()=>{
  const contacts={tarot:3,exu:1,bellyDash:1,belly:2,cone:1,crowd:4,guitar:2,cat:6,diaper:1,rush:1,
    shine:1,hookah:3,basket:1,gust:1,mirror:1,cannon:3,scales:1,protest:1,lawBook:1,energyDrink:0,crescent:1,kickChain:10,duck:1,duckDrop:1,barbell:1,transform:0,podCloud:1,podWaves:3};
  for(const cfg of roster)for(const side of [-1,1])for(const key of ["special","super"]){
    const g=new Fight(cfg,cfg),[f,t]=g.f;
    f.x=480;t.x=f.x+side*(cfg.width+2);f.energy=100;
    if(!cfg[key]){
      g.step([{[key]:true},{}]);assert.equal(f.move,null);assert.equal(f.energy,100);assert.equal(f.cd,0);continue;
    }
    let effect;
    let hits=0;
    for(let tick=0;tick<270;tick++){
      g.step([tick===0?{[key]:true}:{},{}]);
      hits+=g.impacts.length;
      if(tick===0){effect=f.move.effect;if(key==="super")assert.equal(f.energy,0);else assert.equal(f.cd,f.move.cooldown??cfg.cooldown);}
    }
    assert.equal(hits,contacts[effect],effect);
    if(effect==="gust")assert.equal(t.x,f.x+side*430);
  }
});
test("a corrida do Bruno atravessa ataques e volta a receber dano na recuperação",()=>{
  const cfg=roster.find(c=>c.id==="bruno"),g=new Fight(cfg,cfg),[f,t]=g.f;
  f.x=200;t.x=750;f.energy=100;
  g.step([{super:true},{}]);
  const inject=()=>g.shots.push({owner:t,x:f.x-20,y:f.y-55,w:80,h:35,v:-1,kind:"special",m:{damage:5,push:1}});
  while(f.frame<f.move.startup)g.step([{},{}]);
  inject();g.step([{},{}]);assert.equal(f.hp,cfg.hp);
  while(f.frame<f.move.startup+f.move.active)g.step([{},{}]);
  inject();g.step([{},{}]);assert(f.hp<cfg.hp);
});
test("a pausa do Junior congela relógio, rival e projéteis até a primeira onda",()=>{
  const cfg=roster.find(c=>c.id==="junior"),g=new Fight(cfg,cfg),[f,t]=g.f;
  f.energy=100;g.step([{super:true},{}]);
  const time=g.time,x=t.x;
  g.shots.push({owner:t,x:800,y:20,w:5,h:5,v:-3,kind:"special",m:{damage:2,push:1}});
  for(let i=0;i<30;i++)g.step([{}, {right:true,light:true}]);
  assert.equal(g.time,time);assert.equal(t.x,x);assert.equal(g.shots[0].x,800);
  for(let i=0;i<85;i++)g.step([{}, {right:true}]);
  assert(g.time<time && t.x>x && g.shots[0].x<800);
});

test("treino mantém especiais cheios, regenera o P2 após uma pausa e continua após dano letal",()=>{
  const g=new Fight(roster[0],roster[1],{training:true});
  const [p1,p2]=g.f, initialTime=g.time;
  assert.deepEqual([p1.energy,p2.energy],[100,100]);
  g.step([{super:true},{super:true}]);
  assert.equal(p1.state,"super");assert.equal(p2.state,"super");
  assert.deepEqual([p1.energy,p2.energy],[100,100]);

  const practice=new Fight(roster[0],roster[1],{training:true});
  const [attacker,target]=practice.f;
  attacker.x=410;target.x=410+(attacker.cfg.width+target.cfg.width)/2+2;
  target.hp=1;
  for(let i=0;i<20;i++)practice.step([i===0?{light:true}:{},{}]);
  assert.equal(target.hp,1);
  for(let i=0;i<90;i++)practice.step([{},{}]);
  assert(target.hp>1 && target.hp<target.cfg.hp);
  for(let i=0;i<6100;i++)practice.step([{},{}]);
  assert.equal(target.hp,target.cfg.hp);assert.equal(practice.time,initialTime);
  assert.equal(practice.result(),null);
});

test("a barrigada avança, quebra a guarda, reduz o dano bloqueado e derruba uma vez dos dois lados",()=>{
  const cfg=roster.find(c=>c.id==="thiago");
  for(const face of [-1,1])for(const blocked of [false,true]){
    const game=new Fight(cfg,cfg),[f,t]=game.f;f.x=480;t.x=f.x+face*128;
    let impacts=0,fall=false;
    for(let n=0;n<85;n++){
      const guard=blocked && Math.abs(t.x-f.x)<62?{guard:true}:{};
      game.step([n===0?{special:true}:{},guard]);
      impacts+=game.impacts.length;fall ||= t.state==="fall";
    }
    assert((f.x-480)*face>45);assert.equal(impacts,1);assert.equal(fall,true);assert.equal(cfg.hp-t.hp,blocked?3:17);
    assert((t.x-f.x)*face>0);
  }
});
test("a abertura congela sessenta passos e a barrigada racha o chão mesmo quando erra",()=>{
  const cfg=roster.find(c=>c.id==="thiago"),game=new Fight(cfg,cfg),[f,t]=game.f;
  f.energy=100;f.x=150;t.x=685;const floor=f.y;
  game.step([{super:true},{}]);const tick=game.tick,time=game.time;
  assert.equal(game.focusMask,1);
  const rivalX=t.x;
  for(let n=0;n<60;n++){
    assert.equal(game.focusMask,1);assert.equal(game.stop,60-n);
    game.step([{}, {right:true}]);assert.equal(t.x,rivalX);assert.equal(f.frame,1);
  }
  assert.equal(game.tick,tick);assert.equal(game.time,time);assert.equal(game.focusMask,0);
  let height=0;
  for(let n=0;n<90;n++){game.step([{},{}]);height=Math.max(height,floor-f.y);}
  assert(fightCamera(f,t).floorY-height*fightCamera(f,t).zoom<10);assert(f.crackAt>0);assert.equal(f.crackX,f.x);assert.equal(t.hp,cfg.hp);
});

test("barrigada sísmica segue em diagonal no erro e mergulha no contato da subida",()=>{
  const thiago=roster.find(c=>c.id==="thiago");
  for(const face of [-1,1])for(const near of [true,false]){
    const game=new Fight(thiago,thiago),[f,t]=game.f;
    f.x=480;t.x=f.x+face*(near?56:425);f.energy=100;
    const floor=f.y;let height=0,hits=0,land=0;
    for(let n=0;n<175;n++){
      game.step([n===0?{super:true}:{},{}]);height=Math.max(height,floor-f.y);
      if(game.impacts.length && hits===0 && near)assert(f.vy<0 && f.y<floor);
      hits+=game.impacts.length;if(f.crackAt && !land)land=n;
    }
    assert.equal(hits,near?2:0);
    assert(near?height>55 && height<95:height>220);assert(near?land<113:land>113);
    if(!near)assert((f.x-480)*face>240);
  }
});

test("Bruno lança o rival, cruza e freia além dele, inclusive no canto e no K.O.",()=>{
  const cfg=roster.find(c=>c.id==="bruno");
  for(const face of [-1,1])for(const corner of [true,false])for(const ko of [true,false]){
    const game=new Fight(cfg,roster[0]),[f,t]=game.f;
    t.x=corner?(face===1?932:28):480;f.x=t.x-face*130;f.energy=100;
    if(ko)t.hp=1;
    const floor=t.y;let hits=0,height=0,braked=false;
    for(let n=0;n<208;n++){
      game.step([n===0?{super:true}:{},{}]);
      hits+=game.impacts.length;height=Math.max(height,floor-t.y);
      if(f.move?.effect==="rush" && f.frame>f.move.startup+f.move.active)braked=true;
    }
    assert.equal(hits,1);assert(height>75);assert(braked);
    const gap=(f.x-t.x)*face;assert(gap>40 && gap<65);
  }
});

test("o foco de especial aproxima a câmera do autor e volta ao plano da luta",()=>{
  const game=new Fight(roster[0],roster[1]),[a,b]=game.f;
  a.x=265;b.x=695;const base=fightCamera(a,b);
  for(const mask of [1,2,3]){
    game.focusMask=mask;game.stop=60;const start=specialCamera(game);
    game.stop=30;const peak=specialCamera(game);
    assert(peak.zoom>start.zoom && start.zoom>base.zoom);
    const center=peak.x+480/peak.zoom;
    if(mask===1)assert(center<350);if(mask===2)assert(center>610);
    if(mask===3)for(const f of game.f)assert((f.x-peak.x)*peak.zoom>=20 && (f.x-peak.x)*peak.zoom<=940);
    game.stop=1;assert(Math.abs(specialCamera(game).zoom-start.zoom)<1e-8);
    game.focusMask=0;assert.deepEqual(specialCamera(game),base);
  }
});

test("contador separa hits, combos verdadeiros, recuperação e bloqueios",()=>{
  for(const side of [0,1]){
    const g=new Fight(roster[0],roster[1]),f=g.f[side],t=g.f[1-side];
    const step=(guard=false)=>{const pads=[{},{}];if(guard)pads[1-side]={guard:true};g.step(pads);};
    const hit=(id,guard=false)=>{
      while(g.stop)step();
      g.shots.push({owner:f,x:t.x-8,y:t.y-55,w:16,h:16,v:f.face,age:0,kind:"special",m:{damage:1,push:0,stagger:4,swingId:id}});
      step(guard);
    };
    hit(1);assert.equal(f.hitCount,1);
    hit(2);assert.equal(f.hitLabel,"HIT COMBO");assert.equal(f.hitCount,2);
    for(let n=0;n<20;n++)step();
    for(let n=0;n<46;n++)step(); // Começa outra pressão após a janela de repetição.
    hit(3);assert.equal(f.hitCount,1);
    for(let n=0;n<20;n++)step();
    hit(3);assert.equal(f.hitLabel,"HITS");assert.equal(f.hitCount,2);
    for(let n=0;n<20;n++)step();
    const until=f.countUntil;hit(3,true);assert.equal(f.countUntil,until);assert.equal(f.combo,0);
    assert.equal(t.hitCount,0);
  }
});
test("balões de Bruno e Hi continuam visíveis após a recuperação do golpe",()=>{
  for(const [id,action] of [["bruno","super"],["mattew","special"]]){
    const cfg=roster.find(c=>c.id===id),g=new Fight(cfg,cfg),f=g.f[0];f.energy=100;
    g.step([{[action]:true},{}]);
    assert.equal(f.speech,cfg[action].speech);
    while(f.move)g.step([{},{}]);
    assert(f.speechUntil-g.tick>=59);
  }
});

test("todos os lutadores saltam sobre um adversário que fecha o canto",()=>{
  for(const cfg of roster)for(const rival of roster)for(const dir of [-1,1])for(const index of [0,1]){
    const game=index===0?new Fight(cfg,rival):new Fight(rival,cfg);
    const jumper=game.f[index],blocker=game.f[1-index];
    jumper.x=dir===1?28:932;
    blocker.x=jumper.x+dir*(cfg.width+rival.width)/2;
    for(let tick=0;tick<54;tick++){
      const pads=[{},{}];
      pads[index]={up:tick===0,right:dir===1,left:dir===-1};
      pads[1-index]={left:dir===1,right:dir===-1};
      game.step(pads);
    }
    assert.equal(jumper.y,302);
    assert((jumper.x-blocker.x)*dir>0,cfg.id+" vs "+rival.id);
  }
});

test("disparos aéreos saem em diagonal, seguram a altura e depois liberam a queda",()=>{
  for(const id of ["bruno","felipe","nicolas","mattew","junior"])for(const face of [-1,1]){
    const cfg=roster.find(c=>c.id===id),g=new Fight(cfg,cfg),[f,t]=g.f;
    f.x=480;t.x=f.x+face*260;f.y=210;f.vy=-4;f.energy=100;
    const key=id==="junior"?"super":"special";
    g.step([{[key]:true},{}]);assert.equal(f.y,210);
    let first;
    for(let i=0;i<210 && f.move;i++){
      const oldX=f.x;g.step([{left:true},{}]);assert.equal(f.x,oldX);
      if(f.move)assert.equal(f.y,210);
      const shot=g.shots[0];
      if(shot && !first){first={shot,x:shot.x,y:shot.y};assert(shot.v*face>0);}
      else if(shot && first.shot===shot && shot.x!==first.x){
        assert(Math.abs((shot.x-first.x)*face-(shot.y-first.y))<1e-7);
      }
    }
    assert(first);assert.equal(f.move,null);g.step([{},{}]);assert(f.y>210);
  }
});

test("especiais aéreos respeitam o chão da caravela, a corrida e o mergulho",()=>{
  const make=id=>{const c=roster.find(r=>r.id===id),g=new Fight(c,c);g.f[0].energy=100;return g;};
  const bruno=make("bruno");bruno.f[0].y-=70;bruno.step([{super:true},{}]);
  assert.equal(bruno.f[0].move,null);assert.equal(bruno.f[0].energy,100);
  const hiShots=[];
  for(const height of [0,90]){
    const hi=make("mattew");hi.f[0].y-=height;hi.step([{super:true},{}]);
    for(let n=0;n<110 && !hi.shots.length;n++)hi.step([{},{}]);
    assert(hi.shots.length);hiShots.push(hi.shots[0].y);
  }
  assert.equal(hiShots[0],hiShots[1]);
  const thiago=make("thiago"),[f]=thiago.f;f.y-=105;f.vy=-7;thiago.step([{super:true},{}]);
  for(let n=0;n<110 && f.crackAt==null;n++){
    const last=f.y;thiago.step([{},{}]);assert(f.y>=last);
  }
  assert(f.crackAt>0);assert.equal(f.y,302);
});

test("na torre, o adversário determina a arena de cada andar",()=>{
  const expected={thiago:"comida",joao:"augusta",felipe:"roda",bruno:"laje",junior:"lounge",mattew:"caravela",nicolas:"street",andre:"uemg",jhonny:"capoeira",luca:"guarulhos",jose:"academia",karen:"bar",lya:"beco"};
  for(const player of roster){
    const tower=new Tower(player);
    for(tower.floor=0;tower.floor<tower.opponents.length;tower.floor++)assert.equal(tower.stage,expected[tower.opponent.id]);
  }
});
test("o Beco da Meia-Noite aparece na seleção e mantém o piso fixo na arena",()=>{
  const {stages,drawFightBackdrop,WORLD,FLOOR}=vm.runInNewContext(
    ["engine/stages.js","engine/physics.js","ui/camera.js"].map(p=>fs.readFileSync(path.join(root,p),"utf8")).join("\n")+
    "\n;({stages,drawFightBackdrop,WORLD,FLOOR})",
    {document:{createElement:()=>({getContext:()=>({drawImage(){}})})}});
  const stage=roster.find(c=>c.id==="lya").homeStage;
  assert.equal(stages.find(s=>s.id===stage).name,"Beco da Meia-Noite");
  const image={naturalWidth:2048,naturalHeight:768};
  const draws=[];
  const context={drawImage:(_,x,y,w,h)=>draws.push([x,y,w,h])};
  for(const zoom of [1.7,1.7*1.26])for(const x of [0,WORLD-WORLD/zoom]){
    drawFightBackdrop(context,image,{x,zoom,floorY:342},456,stage);
  }
  const [x,y,w,h]=draws[0];
  assert.ok(x<=0 && x+w>=WORLD);
  assert.equal(y+.93*h,FLOOR);
  assert.equal(w/h,image.naturalWidth/image.naturalHeight);
  for(const draw of draws)assert.deepEqual(draw,draws[0]);
});
test("as três variações de André têm efeitos e recargas próprios",()=>{
  const cfg=roster.find(c=>c.id==="andre");
  for(const variant of cfg.special.variants){
    const game=new Fight({...cfg,special:{variants:[variant]}},cfg),[a,b]=game.f;
    a.x=400;b.x=445;
    game.step([{special:true},{}]);
    assert.equal(a.cd,variant.effect==="lawBook"?cfg.cooldown:0);
    while(!game.impacts.length && a.move)game.step([{},variant.effect==="lawBook"?{guard:true}:{}]);
    assert(b.hp<cfg.hp);
    if(variant.effect==="scales"){assert(b.vy<0);assert.notEqual(b.state,"fall");}
    if(variant.effect==="lawBook"){assert(game.impacts[0].blocked);assert.equal(b.state,"fall");}
  }
});
test("o energético acelera o deslocamento e os golpes por tempo limitado",()=>{
  const cfg=roster.find(c=>c.id==="andre"),g=new Fight(cfg,cfg),[f]=g.f;
  f.energy=100;g.step([{super:true},{}]);
  while(f.move)g.step([{},{}]);
  assert(f.haste>0);const x=f.x;g.step([{right:true},{}]);assert(f.x-x>cfg.speed);
  g.step([{heavy:true},{}]);assert(f.move.startup<cfg.moves.heavy.startup);assert(f.move.recovery<cfg.moves.heavy.recovery);
  for(let i=0;i<370;i++)g.step([{},{}]);assert.equal(f.haste,0);
  g.step([{heavy:true},{}]);assert.equal(f.move.startup,cfg.moves.heavy.startup);
});
test("meia-lua aérea desce em diagonal e a voadora bloqueada não inicia a sequência",()=>{
  const cfg=roster.find(c=>c.id==="jhonny"),g=new Fight(cfg,cfg),[f,t]=g.f;
  f.y-=100;const [x,y]=[f.x,f.y];
  g.step([{special:true},{}]);assert.equal(f.move.effect,"diveCrescent");
  for(let i=0;i<10;i++)g.step([{},{}]);assert(f.x>x && f.y>y);
  const duel=new Fight(cfg,cfg),[a,b]=duel.f;a.x=400;b.x=450;a.energy=100;
  let hits=0;for(let i=0;i<150;i++){duel.step([i===0?{super:true}:{},{guard:true}]);hits+=duel.impacts.length;}
  assert.equal(hits,1);assert.equal(a.chainStart,null);assert.equal(b.receivedHits,0);
});

test("Jhonny já está no ar quando a voadora do especial faz o primeiro contato",()=>{
  const cfg=roster.find(c=>c.id==="jhonny"),game=new Fight(cfg,cfg),[f,t]=game.f;
  const floor=f.y;
  f.x=400;t.x=450;f.energy=100;
  for(let tick=0;tick<120;tick++){
    game.step([tick===0?{super:true}:{},{}]);
    if(game.impacts.length){
      assert(floor-f.y>=16);
      assert.notEqual(f.chainStart,null);
      return;
    }
  }
  assert.fail("A voadora não fez contato");
});

test("voadora cruza a arena e soma 25 de dano com nove acertos leves e o chute final",()=>{
  const cfg=roster.find(c=>c.id==="jhonny"),target=roster.find(c=>c.id==="felipe");
  for(const face of [1,-1]){
    const g=new Fight(cfg,target),[f,t]=g.f;
    f.x=face===1?200:760;t.x=f.x+face*230;f.energy=100;
    const floor=f.y,damage=[];
    for(let i=0;i<180;i++){
      const hp=t.hp;
      g.step([i===0?{super:true}:{},{}]);
      if(!g.impacts.length)continue;
      if(!damage.length)assert(floor-f.y>target.height*.65);
      damage.push(hp-t.hp);
      assert.equal(t.receivedHits,damage.length);
      if(damage.length<10)assert(t.stun>0 && !t.blockRecoil);
      else assert.equal(t.state,"fall");
    }
    assert.deepEqual(damage,[2,2,2,2,2,2,2,2,2,7]);assert.equal(f.hitCount,10);assert.equal(f.y,floor);
  }
});

test("rollback reproduz o combate com atraso, sequência de André, projéteis, hitstop e placar",()=>{
  const andre=roster.find(f=>f.id==="andre"),bruno=roster.find(f=>f.id==="bruno");
  const setup=()=>{const g=new Fight(andre,bruno);g.f[0].x=449;g.f[1].x=487;return g;};
  const reference=setup(),peers=[new RollbackFight(setup(),0),new RollbackFight(setup(),1)];
  const pending=[[],[]],effects=[];
  let frames=0;
  for(let i=1;i<=1600 && reference.result()===null;i++){
    const pads=[(i%47===1?64:0)|(i%37===0?16:0)|2,(i%57===2?64:0)|(i%27===0?32:0)|1];
    reference.step(pads.map(unpackPad));effects.push(...reference.impacts);
    for(const [side,p] of peers.entries()){
      assert(p.step(pads[side]));pending[side].push([i,pads[1-side]]);
      if(pending[side].length>(side?6:3))assert(p.receive(...pending[side].shift()));
    }
    frames=i;
  }
  const state=g=>JSON.stringify([g.f,g.shots.map(s=>({...s,owner:g.f.indexOf(s.owner)})),g.time,g.stop,g.winner,g.arcadePoints]);
  assert(effects.length>0);
  for(const [side,p] of peers.entries()){
    for(const pair of pending[side])assert(p.receive(...pair));
    assert.equal(state(p.game),state(reference));assert.equal(JSON.stringify(p.impacts),JSON.stringify(effects));
    assert.equal(p.confirmed,frames);assert.equal(p.history.size,0);assert(p.corrected>0);
  }
});
test("rollback limita a previsão e retoma com o comando confirmado",()=>{
  const rb=new RollbackFight(new Fight(roster[0],roster[1]),0);
  for(let i=0;i<12;i++)assert(rb.step(0));
  assert(!rb.step(0));assert(!rb.receive(2,1));assert(rb.receive(1,1));assert(rb.step(0));
});

test("André encadeia as três variações e reinicia após um soco",()=>{
  const cfg=roster.find(c=>c.id==="andre"),g=new Fight(cfg,cfg),f=g.f[0];
  function attack(pad){
    while(f.move || f.cd || g.stop)g.step([{},{}]);
    g.step([pad,{}]);return f.move.effect;
  }
  assert.equal(attack({special:true}),"scales");
  assert.equal(attack({special:true}),"protest");
  attack({light:true});
  for(const effect of ["scales","protest","lawBook","scales"])assert.equal(attack({special:true}),effect);
});
test("três socos de Felipe no canto derrubam e protegem a recuperação",()=>{
  const g=new Fight(roster.find(c=>c.id==="felipe"),roster[0]),[a,b]=g.f;
  a.x=885;b.x=932;
  for(let i=0;i<160 && b.state!=="fall";i++)g.step([{light:true,right:true},{}]);
  assert.equal(b.state,"fall");assert.equal(b.receivedHits,3);
  const hp=b.hp;
  for(let i=0;i<18;i++)g.step([{light:true,right:true},{}]);
  assert.equal(b.hp,hp);
});

test("recuar permite receber dano e a defesa dedicada bloqueia parada ou agachada",()=>{
  for(const down of [false,true])for(const guard of [false,true]){
    const g=new Fight(roster[0],roster[0]),[a,b]=g.f;
    a.x=890;b.x=932;
    for(let i=0;i<20 && !g.impacts.length;i++)g.step([i===0?{light:true}:{},{right:true,guard,down}]);
    assert.equal(g.impacts[0]?.blocked,guard);
  }
});
test("o golpe letal permanece no impacto e a vitória só aparece no resultado",()=>{
  const g=new Fight(roster[0],roster[0]),[a,b]=g.f;a.x=440;b.x=487;b.hp=1;
  for(let i=0;i<30 && g.winner===null;i++)g.step([i===0?{light:true}:{},{}]);
  assert.equal(g.winner,0);assert.equal(a.state,"light");assert(a.move);
  for(let i=0;i<250 && g.result()===null;i++){assert.notEqual(a.state,"win");g.step([{},{}]);}
  assert.equal(g.result(),0);assert.equal(a.state,"win");
});

test("rollback prevê defesa mantida e corrige a soltura atrasada",()=>{
  const g=new Fight(roster[0],roster[1]),rb=new RollbackFight(g,0);
  rb.receive(1,512);rb.step(0);rb.step(0);assert.equal(g.f[1].guard,true);
  rb.receive(2,0);assert.equal(g.f[1].guard,false);assert(rb.corrected>0);
});

test("12 comandos atrasados juntos exigem uma única ressimulação e preservam o resultado",()=>{
  const make=()=>new RollbackFight(new Fight(roster[0],roster[1]),0);
  const one=make(),batch=make(),reference=make(),packets=[];
  for(let n=1;n<=12;n++){
    const mask=n%2?1:2;
    packets.push({n,mask});
    reference.receive(n,mask);reference.step(0);
    one.step(0);batch.step(0);
  }
  for(const p of packets)assert(one.receive(p.n,p.mask));
  assert(batch.receiveBatch(packets));
  assert.equal(one.corrected,78);assert.equal(batch.corrected,12);
  assert.equal(batch.confirmed,12);assert.deepEqual(batch.game,reference.game);
});
