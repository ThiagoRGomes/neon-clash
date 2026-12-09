const SPECIAL_FOCUS_TICKS=60;
function fighter(cfg,x,face){
  return {cfg,x,y:FLOOR,face,hp:cfg.hp,energy:0,cd:0,vy:0,vx:0,state:"idle",frame:0,
    haste:0,chainStart:null,swingId:0,variantIndex:0,repeatMove:null,repeatSwing:null,repeatCount:0,repeatUntil:0,
    combo:0,moveHits:0,lastSwing:null,hitCount:0,hitLabel:"",countUntil:0,receivedHits:0,
    move:null,hit:false,crouch:false,guard:false,blockRecoil:false,stun:0,flash:0,dash:0,dashDir:0,dashCd:0,walkDistance:0};
}
function threatensGuard(defender, attacker, shots){
  const target=body(defender);
  if(shots.some(s=>!s.spent && s.owner===attacker && overlaps(target,{
    x:s.x+Math.min(0,s.v*4), y:s.y+Math.min(0,(s.vy??0)*4),
    w:s.w+Math.abs(s.v*4), h:s.h+Math.abs((s.vy??0)*4)
  }))) return true;
  const m=attacker.move;
  if(!m || m.effect==="energyDrink" || (m.projectile && m.effect!=="guitar") || (attacker.hit && m.effect!=="belly") || attacker.frame>=m.startup+m.active) return false;
  const box=attackBox(attacker,Math.max(attacker.frame+1,m.startup+1)), margin=8+2*(m.advance||0);
  return overlaps(target,{x:box.x-(attacker.face<0?margin:0),y:box.y-4,w:box.w+margin,h:box.h+8});
}
function prone(f){
  return ["fall","down","rise","defeat"].includes(f.state);
}
function launchFighter(f, speed){
  f.move=null; f.dash=0; f.stun=0; f.guard=false; f.blockRecoil=false; f.crouch=false;
  f.throwEnd=null;
  f.vy=-speed; f.state="fall"; f.frame=0;
}
function advanceFall(f){
  f.frame++;
  if(f.state==="fall"){
    if(f.throwEnd!=null)f.x+=(f.throwEnd-f.x)*.19;
    else f.x=clamp(f.x+f.vx,28,WORLD-28);
    f.vx*=.91;
    f.vy+=.55; f.y=Math.min(FLOOR,f.y+f.vy);
    if(f.y===FLOOR){if(f.throwEnd!=null)f.x=f.throwEnd;f.throwEnd=null;f.state="down";f.frame=0;f.vx=0;f.vy=0;}
  }else if(f.state==="down" && f.frame>=22){
    f.state="rise"; f.frame=0; f.crouch=true;
  }else if(f.state==="rise" && f.frame>=9){
    f.state="idle"; f.frame=0; f.crouch=false;
  }
}
function advanceFighter(f,enemy,pad,shots,threat=threatensGuard(f,enemy,shots)){
  f.haste=Math.max(0,f.haste-1);
  const speedFactor=f.haste?1.45:1;
  f.cd=Math.max(0,f.cd-1); f.flash=Math.max(0,f.flash-1); f.dashCd=Math.max(0,f.dashCd-1);
  if(prone(f)){advanceFall(f);return;}
  const dir=Number(!!pad.right)-Number(!!pad.left), grounded=f.y>=FLOOR;
  f.guard=false;
  if(f.stun>0){ f.stun--; f.state="stun"; }
  else if(f.dash>0){ f.dash--; f.x+=f.dashDir*8*speedFactor; f.state="dash"; }
  else if(!f.move){
    f.face=enemy.x>=f.x?1:-1;
    f.crouch=grounded && !!pad.down;
    f.guard=grounded && dir===-f.face && threat;
    f.state=f.crouch?"crouch":dir?"walk":"idle";
    const action=["super","special","heavy","light"].find(k=>pad[k] && (grounded||!f.cfg[k]?.groundOnly) && (k!=="super"||(f.cfg.super && f.energy>=100)) && (k!=="special"||(f.cfg.special && !f.cd)));
    if(action){
      let moveKey=action;
      if(action==="light"){
        if((!grounded || pad.up) && f.cfg.moves.airPunch){
          moveKey="airPunch"; f.crouch=false;
          if(grounded) f.vy=-f.cfg.jump;
        }else if(f.crouch && f.cfg.moves.uppercut) moveKey="uppercut";
      }
      if(action==="heavy"){
        if((!grounded || pad.up) && f.cfg.moves.flyingKick){
          moveKey="flyingKick"; f.crouch=false;
          if(grounded) f.vy=-f.cfg.jump;
        }else if(f.crouch && f.cfg.moves.lowKick) moveKey="lowKick";
      }
      f.swingId++;
      const basic=f.cfg.moves[moveKey];
      let move=basic||f.cfg[moveKey];
      if(move.variants){
        const variants=move.variants;
        move=variants[f.variantIndex];
        f.variantIndex=(f.variantIndex+1)%variants.length;
      }else f.variantIndex=0;
      if(!grounded && move.air)move=move.air;
      if(f.haste && (basic || action==="special"))move={...move,startup:Math.max(1,Math.round(move.startup*.65)),recovery:Math.max(1,Math.round(move.recovery*.65))};
      f.chainStart=null;
      f.move=move; f.state=moveKey; f.frame=0; f.hit=false; f.guard=false;
      f.airCast=!grounded && !!f.move.effect;
      if(f.airCast){f.vx=0;f.vy=0;}
      f.rushEnd=null;f.landedHit=false;if(f.move.effect)f.crouch=false;
      if(f.move.pose==="kick") f.crouch=false;
      if(action==="super") f.energy=0;
      if(action==="special") f.cd=f.move.cooldown??f.cfg.cooldown;
    }else if(pad.dash && !f.dashCd && grounded){
      f.dash=7; f.dashDir=dir||f.face; f.dashCd=27; f.guard=false; f.crouch=false; f.state="dash";
    }else{
      if(f.guard){f.state="guard";f.vx=0;}
      else if(!f.crouch) f.x+=dir*speedFactor*((!grounded || pad.up)?f.cfg.airSpeed:f.cfg.speed);
      if(pad.up && grounded){ f.vy=-f.cfg.jump; f.crouch=false; f.guard=false; }
    }
  }
  if(f.move){
    const m=f.move; f.frame++;
    if(m.airborne) f.x+=dir*f.cfg.airSpeed*speedFactor;
    if(m.pose==="uppercut" && f.frame>m.startup) f.crouch=false;
    if(m.effect)advanceAbility(f,shots);
    else if(f.frame===m.startup+1 && m.projectile){
      const size=m.reach, b=body(f);
      shots.push({owner:f,x:f.face>0?b.x+b.w:b.x-size,y:b.y+b.h*.35,w:size,h:size*.55,v:f.face*m.projectile,m,kind:f.state});
    }
    if(m.effect==="belly" && f.hit && f.y<FLOOR){
      f.x+=clamp(enemy.x-f.x,-5,5);
    }
    if(active(f)){
      if(m.effect==="rush" && f.rushEnd!=null)advanceRush(f);
      else if(f.chainStart===null) f.x+=f.face*(m.advance||0);
    }
    if(f.frame>=m.startup+m.active+m.recovery){ f.move=null; f.state="idle"; }
  }
  f.x=clamp(f.x+f.vx,28,WORLD-28); f.vx*=.76;
  if(f.airCast && f.move && (f.move.effect!=="belly" || f.frame===1))return;
  f.vy+=.55; f.y=Math.min(FLOOR,f.y+f.vy);
  if(f.y===FLOOR){
    f.vy=0;
    if(f.move?.airborne){ f.move=null; f.state="idle"; }
  }
}
function advanceRush(f){
  const remaining=f.rushEnd-f.x;
  f.x+=clamp(remaining,-f.move.advance,f.move.advance);
  if(f.x===f.rushEnd)f.frame=f.move.startup+f.move.active;
}
function active(f){return f.move && f.frame>f.move.startup && f.frame<=f.move.startup+f.move.active;}
class Fight{
  constructor(left,right,{training=false}={}){
    this.f=[fighter(left,295,1),fighter(right,665,-1)];
    this.training=training;
    this.arcadePoints=[0,0];
    this.regenDelay=0;
    if(training)for(const f of this.f)f.energy=100;
    this.focusMask=0; this.shots=[]; this.time=99*60; this.stop=0; this.impacts=[]; this.tick=0;this.winner=null;this.endTicks=0;
  }
  step(pads){
    this.impacts=[]; if(this.stop){if(!--this.stop)this.focusMask=0;return;}
    this.tick++;
    if(this.winner!==null){this.animateEnding();return;}
    const [a,b]=this.f;
    const frozen=this.f.map((f,i)=>stoppingTime(this.f[1-i])&&!stoppingTime(f));
    const timeStopped=this.f.some(stoppingTime);
    if(!timeStopped && !this.training)this.time--;
    const oldA=a.x,oldB=b.x;
    const threats=[threatensGuard(a,b,this.shots),threatensGuard(b,a,this.shots)];
    this.f.forEach((attacker,i)=>{
      const victim=this.f[1-i];
      if(!victim.stun && !prone(victim) && !frozen[1-i])attacker.combo=0;
    });
    this.f.forEach((f,i)=>{
      const previousY=f.y;
      if(!frozen[i])advanceFighter(f,this.f[1-i],pads[i],this.shots,threats[i]);
      if(!frozen[i] && f.frame===1 && f.move?.speech){
        f.speech=f.move.speech;f.speechUntil=this.tick+Math.max(120,f.move.startup+f.move.active+f.move.recovery+60);
      }
      if(!frozen[i] && f.state==="super" && f.frame===1){
        this.focusMask|=1<<i;this.stop=Math.max(this.stop,SPECIAL_FOCUS_TICKS);
      }
      if(previousY<FLOOR && f.y===FLOOR && f.move?.effect==="belly"){
        f.crackAt=this.tick;f.crackX=f.x;f.frame=f.move.startup+f.move.active;
      }
    });
    const crossing=this.f.some(f=>
      (f.move?.effect==="rush" && f.rushEnd!=null && active(f)) ||
      (f.move?.effect==="belly" && (f.hit || f.airCast) && f.y<FLOOR));
    if(!crossing)separate(a,b,oldA,oldB);
    limitRetreat(a,b,oldA,oldB);
    for(const [f,previousX] of [[a,oldA],[b,oldB]]){
      if(f.state==="walk" && f.y===FLOOR)f.walkDistance+=(f.x-previousX)*f.face;
      else f.walkDistance=0;
    }
    const hits=[];
    this.f.forEach((f,i)=>{
      const target=this.f[1-i];
      if(frozen[i])return;
      if(f.move?.effect){abilityContact(f,target,hits);return;}
      if(active(f)&&!f.move.projectile&&!f.hit&&!invulnerable(target)&&overlaps(attackBox(f),body(target))){
        const box=attackBox(f), hurt=body(target);
        const contact={x:(Math.max(box.x,hurt.x)+Math.min(box.x+box.w,hurt.x+hurt.w))/2,
          y:(Math.max(box.y,hurt.y)+Math.min(box.y+box.h,hurt.y+hurt.h))/2};
        hits.push([f,target,f.move,f.state,f.face,target.guard,contact]); f.hit=true;
      }
    });
    this.shots=this.shots.filter(s=>{
      if(timeStopped)return true;
      const lastX=s.x;
      if(s.age!==0){s.x+=s.v;if(s.art!=="cannon")s.y+=s.vy??0;}
      s.age=(s.age??0)+1; const t=s.owner===a?b:a;
      if(s.art==="cannon"){s.y+=s.vy;s.vy+=.045;}
      if(!s.spent && !invulnerable(t)&&overlaps({...s,x:Math.min(lastX,s.x),w:s.w+Math.abs(lastX-s.x)},body(t))){
        hits.push([s.owner,t,s.m,s.kind,Math.sign(s.v),t.guard]);
        if(s.art!=="crowd")return false;
        s.spent=true;
      }
      const onStage=s.x+s.w>=0 && s.x<=WORLD && s.y+s.h<=FLOOR;
      if(!onStage && s.art==="cannon"){
        this.impacts.push({x:clamp(s.x+s.w/2,4,WORLD-4),y:Math.min(s.y+s.h,FLOOR),heavy:true,blocked:false});
      }
      return onStage || (s.art==="cannon" && s.y+s.h<FLOOR && (s.x+s.w<0 && s.v>0 || s.x>WORLD && s.v<0));
    });
    for(const [f,t,m,kind,d,blocked,contact] of hits){
      const damage=Math.max(1,Math.round(m.damage*f.cfg.power*(blocked?.16:1)));
      let repeatFall=false;
      if(blocked){f.combo=0;f.lastSwing=null;t.repeatCount=0;}
      else{
        t.receivedHits++;
        const swing=m.swingId??f.swingId;
        const move=m.effect??kind;
        f.repeatCount=0;
        if(t.repeatCount===0 || swing!==t.repeatSwing){
          t.repeatCount=t.repeatMove===move && this.tick<=t.repeatUntil?t.repeatCount+1:1;
          t.repeatMove=move;t.repeatSwing=swing;
          repeatFall=t.repeatCount===3;
        }
        t.repeatUntil=this.tick+45;
        f.combo++;f.moveHits=f.lastSwing===swing?f.moveHits+1:1;f.lastSwing=swing;
        f.hitCount=Math.max(f.combo,f.moveHits);
        f.hitLabel=f.combo>=2 && f.combo>=f.moveHits?"HIT COMBO":f.hitCount>1?"HITS":"HIT";
        f.countUntil=this.tick+72;
      }
      if(!this.training && !blocked)this.arcadePoints[f===a?0:1]+=10*Math.min(t.hp,damage);
      t.hp=Math.max(0,t.hp-damage); t.vx=blocked?0:d*m.push;
      if(this.training && t===b)this.regenDelay=60;
      t.move=null; t.dash=0; t.stun=blocked?5:(m.stagger??(kind==="light"?9:14)); t.flash=blocked?3:7;
      t.blockRecoil=blocked;
      if(repeatFall || !t.hp || (blocked && m.knockdownOnBlock) || (!blocked && (m.knockdown??["heavy","uppercut","super"].includes(kind)))){
        t.repeatCount=0;
        launchFighter(t,m.launch??(kind==="super"?8:5.5));
        if(m.effect==="rush" && !blocked){
          const gap=(f.cfg.width+t.cfg.width)/2+10;
          f.rushEnd=clamp(t.x+d*gap,28,WORLD-28);
          t.throwEnd=f.rushEnd-d*gap;
          // Reserve the crossing frames even on the last active tick of the run.
          const steps=Math.ceil(Math.abs(f.rushEnd-f.x)/m.advance);
          f.frame=Math.min(f.frame,m.startup+m.active-steps);
        }
        if(m.effect==="gust" && !blocked)t.throwEnd=clamp(f.x+d*MAX_FIGHTER_GAP,28,WORLD-28);
      }else if(!blocked && m.launch){t.vy=-m.launch;t.crouch=false;}
      if(blocked) f.vx=-d*4;
      if(kind!=="super")f.energy=Math.min(100,f.energy+damage+3);
      t.energy=Math.min(100,t.energy+damage+2);
      this.stop=Math.max(this.stop,m.hitstop??(kind==="light"||blocked?2:6));
      this.impacts.push({...contact??{x:t.x-d*t.cfg.width/2,y:t.y-body(t).h*.6},heavy:kind!=="light",blocked, bloodDirection:blocked?0:(d||f.face)});
    }
    if(this.training){
      a.energy=b.energy=100;
      if(!a.hp)a.hp=a.cfg.hp;
      b.hp=Math.max(1,b.hp);
      if(!timeStopped){
        if(this.regenDelay>0)this.regenDelay--;
        else b.hp=Math.min(b.cfg.hp,b.hp+b.cfg.hp/120);
      }
      return;
    }
    if(!a.hp || !b.hp || this.time<=0){
      const delta=a.hp*b.cfg.hp-b.hp*a.cfg.hp;
      this.winner=delta===0?-1:delta>0?0:1;
      if(this.winner>=0){
        const victor=this.f[this.winner];
        this.arcadePoints[this.winner]+=roundBonus(victor.hp,victor.cfg.hp,this.time);
      }
      this.shots=[];
      this.f.forEach((f,i)=>{
        if(i===this.winner && f.move?.effect==="rush" && f.rushEnd!=null)return;
        f.move=null; f.guard=false; f.stun=0; f.blockRecoil=false; f.dash=0;
        if((!f.hp || (this.winner>=0 && i!==this.winner)) && f.state!=="fall")launchFighter(f,this.time<=0?2.5:5);
        if(f.hp && !prone(f)){f.state="idle";f.crouch=false;}
      });
    }
  }
  animateEnding(){
    this.endTicks++;
    const [a,b]=this.f, oldA=a.x, oldB=b.x;
    this.f.forEach((f,i)=>{
      f.flash=Math.max(0,f.flash-1);
      if(f.move?.effect==="rush" && f.rushEnd!=null){
        f.frame++;
        if(f.x!==f.rushEnd)advanceRush(f);
        if(f.frame<f.move.startup+f.move.active+f.move.recovery)return;
        f.move=null;
      }
      if(f.state==="fall")advanceFall(f);
      if(!f.hp || (this.winner>=0 && i!==this.winner)){if(f.state==="down")f.state="defeat";return;}
      if(prone(f)){if(f.state!=="fall")advanceFall(f);return;}
      if(f.y<FLOOR){f.vy+=.55;f.y=Math.min(FLOOR,f.y+f.vy);}
      if(f.y===FLOOR && this.endTicks>=12 && i===this.winner)f.state="win";
    });
    limitRetreat(a,b,oldA,oldB);
  }
  result(){
    return this.endTicks>=85?this.winner:null;
  }
}
