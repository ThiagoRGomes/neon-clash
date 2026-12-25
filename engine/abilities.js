function invulnerable(f){
  return prone(f) || (f.move?.effect==="rush" && active(f));
}
function stoppingTime(f){
  return ["hookah","podWaves"].includes(f.move?.effect) && f.frame<=f.move.startup;
}
function gustGeometry(f){
  const h=f.cfg.height, art=f.cfg.sprite?.abilitySheet;
  const nose=f.airCast && art?.airUltimate?poseGeometry(f):null;
  return {start:nose?(nose.x-f.x)*f.face:(art?.noseX??.2)*h, end:f.cfg.width*.36+f.move.reach,
    noseY:nose?nose.y-f.y:-(art?.noseHeight??.8)*h,drop:.16*h,spread:.18*h};
}
function airCastPose(f){
  if(!f.airCast)return null;
  const art=f.cfg.sprite?.abilitySheet;
  if(f.state!=="super")return art?.airPower;
  if(art?.airRelease && f.frame>f.move.startup)return art.airRelease;
  return art?.airUltimate;
}
// These normalized landmarks refer to the uncropped pose, measured from its top-left.
function poseGeometry(f){
  const art=f.cfg.sprite.abilitySheet, air=airCastPose(f), rect=air?.rect??art.power;
  const h=f.cfg.height*(air?.height??art.powerHeight??1), w=h*rect[2]/rect[3], pivot=air?.pivot??art.pivot??.5;
  const [u,v]=air?.outlet??art.outlet??[.75,.48];
  return {h,w,pivot,x:f.x+f.face*w*(u-pivot),y:f.y-h*(1-v)};
}
function caravelGeometry(f){
  const h=f.cfg.height*2.05,w=h*626/621,x=f.x-f.face*w*.53;
  return {x,y:FLOOR,w,h,muzzleX:x+f.face*w*.34,muzzleY:FLOOR-h*.35};
}
function abilityBox(f){
  if(["duckDrop","transform"].includes(f.move.effect))return {x:f.x,y:f.y,w:0,h:0};
  if(f.move.effect==="podWaves"){
    const m=f.move,phase=Math.max(0,f.frame-m.startup-1)%m.interval/(m.interval-1);
    const w=33+phase*38,h=f.cfg.height*(.38+.86*phase);
    const center=f.x+f.face*(f.cfg.height*.26+phase*m.reach);
    const centerY=f.y-f.cfg.height*(.87-.30*phase);
    return {x:center-w/2,y:centerY-h/2,w,h};
  }
  const m=f.move, h=f.cfg.height, face=f.face, hand=f.x+face*f.cfg.width*.36;
  if(m.effect==="protest" || m.effect==="shine" || m.effect==="belly"){
    const radius=m.effect==="belly" && f.y<FLOOR?46:m.reach;
    return {x:f.x-radius,y:f.y-h,w:radius*2,h:h+4};
  }
  if(m.effect==="gust"){
    const g=gustGeometry(f),top=g.noseY+g.drop-g.spread-3;
    return {x:f.x+(face>0?g.start:-g.end),y:f.y+top,w:g.end-g.start,h:2*g.spread+6};
  }
  if(m.effect==="cone"){
    const mouth=poseGeometry(f), half=h*.25;
    return {x:face>0?mouth.x:mouth.x-m.reach,y:mouth.y-half,w:m.reach,h:half*2};
  }
  if(m.effect==="cat" && f.airCast){
    const origin=poseGeometry(f),height=h*.18;
    return {x:face>0?origin.x:origin.x-m.reach,y:origin.y-height/2,w:m.reach,h:height};
  }
  if(m.effect==="kickChain" && (f.chainStart===null || f.y<FLOOR-8)){
    return {x:face>0?hand:hand-m.reach,y:f.y-h*.45,w:m.reach,h:h*.44};
  }
  if(m.effect==="diveCrescent"){
    const phase=clamp((f.frame-m.startup)/m.active,0,1);
    const top=.85-.52*phase;
    return {x:face>0?hand:hand-m.reach,y:f.y-h*top,w:m.reach,h:h*.38};
  }
  const top={bellyDash:.65,guitar:.82,cone:.94,cat:.58,rush:.88,crescent:1.03,diveCrescent:.65}[m.effect]??.8;
  const height={bellyDash:.36,guitar:.68,cone:.58,cat:.18,rush:.8,crescent:.85,diveCrescent:.68}[m.effect]??.6;
  return {x:face>0?hand:hand-m.reach,y:f.y-h*top,w:m.reach,h:h*height};
}
function abilityTouches(f,t){
  const box=abilityBox(f), hurt=body(t);
  if(!overlaps(box,hurt))return false;
  if(f.move.effect==="gust"){
    const g=gustGeometry(f);
    const depth=clamp(((t.x-f.x)*f.face+hurt.w/2-g.start)/box.w,0,1);
    const center=f.y+g.noseY+g.drop*depth, half=3+g.spread*depth;
    return hurt.y<center+half && hurt.y+hurt.h>center-half;
  }
  if(["shine","protest"].includes(f.move.effect)){
    const cx=box.x+box.w/2,cy=box.y+box.h/2;
    const dx=(clamp(cx,hurt.x,hurt.x+hurt.w)-cx)/(box.w/2);
    const dy=(clamp(cy,hurt.y,hurt.y+hurt.h)-cy)/(box.h/2);
    return dx*dx+dy*dy<=1;
  }
  if(f.move.effect==="cone"){
    const depth=clamp(((t.x-f.x)*f.face+t.cfg.width/2)/box.w,0,1);
    const middle=box.y+box.h/2, half=3+depth*box.h*.5;
    return hurt.y<middle+half && hurt.y+hurt.h>middle-half;
  }
  return true;
}
function exuOrigin(f){
  const h=f.cfg.height;
  return {x:clamp(f.x-f.face*h*.52,18,WORLD-18),y:Math.max(FLOOR-235,f.y-h*1.72)};
}
function launchLyaShots(f,shots,enemy){
  const m=f.move,[w,h]=m.size;
  const launch=(origin,v,vy,index=0)=>shots.push({
    owner:f,x:origin.x-w/2,y:origin.y-h/2,w,h,v,vy,index,age:0,art:m.effect,kind:f.state,
    m:{...m,swingId:f.swingId}
  });
  if(m.effect==="exu"){
    // A mira só considera a posição no instante do lançamento.
    const origin=exuOrigin(f),target=body(enemy);
    const dx=enemy.x-origin.x,dy=target.y+target.h/2-origin.y;
    if(dx===0 && dy===0)return launch(origin,0,m.projectile);
    const speed=m.projectile/Math.sqrt(dx*dx+dy*dy);
    launch(origin,dx*speed,dy*speed);
    return;
  }
  const origin=f.cfg.sprite.abilitySheet?.power?poseGeometry(f):
    {x:f.x+f.face*f.cfg.height*.34,y:f.y-f.cfg.height*.65};
  // Variações simétricas com a mesma velocidade total. No ar, gire o leque em 45°.
  for(let i=0;i<m.count;i++){
    const slope=(i-1)*.22;
    const speed=m.projectile/Math.sqrt(1+slope*slope);
    if(f.airCast)launch(origin,f.face*speed*(1-slope)*Math.SQRT1_2,speed*(1+slope)*Math.SQRT1_2,i);
    else launch(origin,f.face*speed,speed*slope,i);
  }
}
function advanceAbility(f,shots,enemy){
  if(f.airCast && f.move.effect==="belly" && f.frame===2)f.frame=f.move.startup+1;
  const m=f.move, age=f.frame-m.startup;
  if(m.effect==="transform" && age===1)f.strength=m.duration;
  if(m.effect==="duckDrop" && age===1){
    const w=84,h=74;
    shots.push({owner:f,x:enemy.x-w/2,y:Math.min(-h,enemy.y-enemy.cfg.height-h-90),w,h,age:0,v:0,vy:8,
      art:m.effect,kind:f.state,m:{...m,swingId:f.swingId}});
  }
  if(m.effect==="energyDrink" && age===1)f.haste=m.duration;
  if(m.effect==="kickChain"){
    if(f.frame===3 && !f.airCast && f.y===FLOOR)f.vy=-10.6;
    if(active(f) && f.chainStart===null){
      // A partir da extensão da perna, o impulso vira um voo rasante.
      f.airCast=false;
      f.vy=.075*age-.55;
    }
  }
  if(m.effect==="diveCrescent" && active(f)){
    f.y=Math.min(FLOOR,f.y+4+Math.min(8,age*.8));
    if(f.y===FLOOR){f.frame=m.startup+m.active;f.airCast=false;}
    else if(age===m.active){f.airCast=false;f.vy=6;}
  }
  if(m.effect==="belly" && age>0){
    if(age===1)f.vy=f.airCast?8:-16.4;
    if(!f.airCast && (age===1 || (f.y<FLOOR && !f.hit)))f.x+=f.face*4.8;
    if(f.hit && f.vy>=0 && f.y<FLOOR)f.vy=Math.max(5,f.vy+.7);
  }
  if(!m.projectile || age<1)return;
  if(m.effect==="tarot" || m.effect==="exu"){
    if(age===1)launchLyaShots(f,shots,enemy);
    return;
  }
  const first=m.effect==="guitar"?6:1, since=age-first;
  if(since<0 || (m.interval?since%m.interval!==0:since!==0))return;
  const index=m.interval?since/m.interval:0;
  if(index>=m.count)return;
  const sizes={crowd:[38,76],guitar:[27,29],diaper:[25,30],hookah:[40,47],basket:[27,27],mirror:[28,32],cannon:[32,32]};
  const [w,h]=m.size??sizes[m.effect], face=f.face;
  let x=f.x+face*f.cfg.width*.5-(face<0?w:0), y=f.y-f.cfg.height*.5-h/2;
  if(m.effect==="podCloud"){
    x=f.x+face*f.cfg.height*.26-(face<0?w:0);
    y=f.y-f.cfg.height*.88-h/2;
  }
  if(["diaper","basket","mirror","guitar","duck"].includes(m.effect)){
    const origin=poseGeometry(f);x=origin.x-w/2;y=origin.y-h/2;
  }
  if(m.effect==="hookah"){
    const mouth=f.airCast?poseGeometry(f):{x:f.x+face*f.cfg.height*.21,y:f.y-f.cfg.height*.80};
    x=mouth.x-w/2;y=mouth.y-h/2;
  }
  if(m.effect==="crowd"){x=face>0?-w:WORLD;y=FLOOR-h;}
  if(m.effect==="cannon"){const ship=caravelGeometry(f);x=ship.muzzleX-w/2;y=ship.muzzleY-h/2+index%2*4;}
  const last=index===m.count-1;
  const diagonal=f.airCast && !["crowd","cannon","podCloud"].includes(m.effect);
  const speed=diagonal?m.projectile*Math.SQRT1_2:m.projectile;
  shots.push({owner:f,x,y,w,h,age:0,v:face*speed,vy:diagonal?speed:m.effect==="cannon"?-1:0,kind:f.state,art:m.effect,
    m:{...m,swingId:f.swingId,damage:m.effect==="guitar"?7:m.damage,knockdown:f.state==="super" && last,
       hitstop:m.count>1?2:4,stagger:m.count>1?6:10}});
}
function abilityContact(f,t,hits){
  const m=f.move, age=f.frame-m.startup, effect=m.effect;
  if(["energyDrink","transform","duckDrop"].includes(effect) || !active(f) || invulnerable(t))return;
  if(m.projectile && effect!=="guitar")return;
  const add=(changes={},block=t.guard,dir=f.face)=>hits.push([f,t,{...m,...changes},f.state,dir,block]);
  if(!abilityTouches(f,t))return;
  if(effect==="podWaves"){
    const wave=Math.floor((age-1)/m.interval);
    if(f.lastWaveSwing===f.swingId && f.lastWave===wave)return;
    f.lastWaveSwing=f.swingId;f.lastWave=wave;
    add({knockdown:wave===2,stagger:8,hitstop:2});
    return;
  }
  if(effect==="kickChain"){
    if(f.chainStart===null){
      if(f.hit)return;
      f.hit=true;
      add({stagger:12});
      if(t.guard){f.frame=m.startup+m.active;return;}
      f.frame=m.startup+1;
      f.chainStart=f.frame;
      f.airCast=false;
      f.vy=Math.max(1,f.vy);
    }else{
      const elapsed=f.frame-f.chainStart;
      const finish=(m.chainHits-1)*m.chainInterval;
      if(elapsed>0 && elapsed<=finish && elapsed%m.chainInterval===0){
        const last=elapsed===finish;
        add({damage:last?m.finisherDamage:m.damage,hitstop:last?7:2,stagger:10,knockdown:last,launch:last?7:0,push:last?6:0});
      }
    }
  }else if(effect==="belly"){
    if(f.y<FLOOR && f.vy<0 && !f.hit){add({knockdown:false,push:1,stagger:12});f.hit=true;f.vy=-7.6;}
    if(f.y===FLOOR && age===m.active && !f.landedHit){add({damage:18,knockdown:true});f.landedHit=true;}
  }else if(effect==="cat"){
    if((age-1)%m.interval===0)add({knockdown:age+m.interval>m.active,hitstop:1,stagger:5});
  }else if(!f.hit){
    add();f.hit=true;
    if(effect==="bellyDash")f.frame=m.startup+m.active;
  }
}
