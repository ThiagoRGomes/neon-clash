function blit(c,src,rect,x,y,w,h,face=1,trimCorner){
  const image=spriteImage(src);
  if(!image.complete || !image.naturalWidth)return false;
  c.save();c.translate(x,y);c.scale(face,1);
  if(trimCorner){
    const cutX=w*trimCorner[0]/rect[2], cutY=h*trimCorner[1]/rect[3];
    c.beginPath();
    c.rect(-w/2,-h,cutX,h);
    c.rect(-w/2,-h+cutY,w,h-cutY);
    c.clip();
  }
  c.drawImage(image,...rect,-w/2,-h,w,h);c.restore();return true;
}
function abilitySprite(c,cfg,key,x,y,w,h,face=1){
  const art=cfg.sprite?.abilitySheet, rect=art?.[key];
  if(!rect)return false;
  const scale=Math.min(w/rect[2],h/rect[3]);
  return blit(c,art[key+"Src"]||art.src,rect,x,y,rect[2]*scale,rect[3]*scale,face);
}
function actionPose(f){
  const m=f.move,age=f.frame-m.startup,windup=f.frame/m.startup;
  switch(m.effect){
    case "tarot":
    case "exu":
      if(age>m.active+7)return null;
      return (f.airCast?"air_":"")+m.effect+(age<=0?"Prep":"Release");
    case "duck":
    case "duckDrop":
      if(age>m.active+4)return null;
      return (f.airCast?"air_":"")+m.effect+(age<=0?"Prep":"Release");
    case "barbell":{
      const prefix=f.airCast?"barraAr":"barra";
      if(age<=0)return prefix+(windup<.35?0:windup<.68?1:2);
      if(age<=m.active)return prefix+(age<=m.active/2?3:4);
      if(age<=m.active+4)return prefix+4;
      return f.airCast || age<=m.active+m.recovery*.75?prefix+5:null;
    }
    case "lawBook":
    case "scales":{
      const phase=age<=0?(windup<.5?0:1):age<=m.active+3?2:age<m.active+m.recovery*.7?1:0;
      return (f.airCast?"air_":"")+m.effect+phase;
    }
    case "protest":return f.airCast?(age<=0?"air_protestPrep":"air_protest"):age<=0?null:"protest";
    case "crescent":return age<=1?"crescent0":age<=m.active*.55?"crescent1":age<=m.active+4?"crescent2":"crescent0";
    case "diveCrescent":{
      if(f.y>=FLOOR)return null;
      if(age<=0)return "airChamber";
      if(age<=m.active*.3)return "airHeel";
      return age<=m.active*.65?"airExtend":"airDive";
    }
    case "kickChain":{
      if(f.chainStart===null){
        if(age<=0)return f.y>=FLOOR?null:"airCoil";
        return age<=m.active?"flying":null;
      }
      const elapsed=f.frame-f.chainStart;
      const finish=(m.chainHits-1)*m.chainInterval;
      if(elapsed>=finish)return elapsed<=finish+4?"kickHigh":"kickChamber";
      if(elapsed<2)return "flying";
      const chamber=elapsed%m.chainInterval===m.chainInterval-1;
      if(f.y<FLOOR-8)return chamber?"airCoil":"airExtend";
      return chamber?"kickChamber":Math.floor(elapsed/m.chainInterval)%2?"kickMid":"kickHigh";
    }
    default:return m.effect;
  }
}

function drawAbilityFighter(c,f){
  const m=f.move, art=(f.strength && f.cfg.boostedSprite || f.cfg.sprite)?.abilitySheet;
  if(!m?.effect || !art)return false;
  if(f.cfg.castFrames && ["podCloud","podWaves","transform"].includes(m.effect)){
    let phase=f.frame<=m.startup*.4?0:f.frame<=m.startup?1:2;
    if(m.effect==="podWaves" && f.frame>m.startup){
      const elapsed=f.frame-m.startup-1,beat=elapsed%m.interval;
      phase=elapsed>=m.active?0:beat<9?2:beat<15?0:1;
    }
    const air=f.airCast && f.cfg.airCastSheet;
    if(air?.[m.effect]){
      const r=air[m.effect][phase],scale=f.cfg.height/air.referenceHeight;
      const h=r[3]*scale;
      return blit(c,air.src,r,f.x,f.y-f.cfg.height+h,r[2]*scale,h,f.face);
    }
    const r=f.cfg.castFrames[phase],h=f.cfg.height,w=h*r[2]/r[3];
    return blit(c,"assets/lutadores/"+f.cfg.id+"/05-conjuracao.png",r,f.x,f.y,w,h,f.face);
  }
  if(art.poses){
    const key=actionPose(f);
    const pose=art.poses[key];
    if(!pose)return false;
    if(m.effect==="kickChain" && f.chainStart!==null && f.frame-f.chainStart>=m.chainInterval && f.frame-f.chainStart<(m.chainHits-1)*m.chainInterval){
      const trail=art.poses[f.y<FLOOR-8?"airSweep":key==="kickHigh"?"kickMid":"kickHigh"];
      const scale=f.cfg.height*trail.height/trail.rect[3],w=trail.rect[2]*scale,h=trail.rect[3]*scale;
      c.save();c.translate(f.x,f.y);c.scale(f.face,1);
      c.beginPath();c.rect(f.cfg.height*.28,-h,w,h);c.clip();c.globalAlpha*=.27;
      blit(c,trail.src||art.src,trail.rect,w*(.5-trail.pivot),0,w,h);
      c.restore();
    }
    const [x,y,w,h]=pose.rect,scale=f.cfg.height*pose.height/h;
    const footY=f.airCast && m.effect==="barbell"?f.y-f.cfg.height+h*scale:f.y;
    return blit(c,pose.src||art.src,[x,y,w,h],f.x+f.face*w*scale*(.5-pose.pivot),footY,w*scale,h*scale,f.face);
  }
  const air=airCastPose(f);
  if(air){
    const g=poseGeometry(f);
    return blit(c,air.src,air.rect,f.x+f.face*g.w*(.5-g.pivot),f.y,g.w,g.h,f.face);
  }
  let index=-1,reference;
  let pose;
  if(m.effect==="rush" && f.frame>m.startup+m.active)pose=art.brake;
  if(m.effect==="bellyDash"){
    const age=f.frame-m.startup;
    if(age<=0 || age>m.active+10)pose=art.brace;
    else if(age>m.active || f.hit)pose=art.charge;
    else pose=Math.floor((age-1)/4)%2?art.charge:art.stride;
  }
  if(m.effect==="belly"){
    if(f.airCast && f.y<FLOOR)pose=art.dive;
    else if(f.frame<=m.startup)pose=art.brace;
    else if(f.y<FLOOR){
      if(f.vy>2)pose=art.dive;
      else pose=f.vy < -4?art.takeoff:art.apex;
    }
  }
  if(pose){
    const scale=f.cfg.height/pose.reference;
    return blit(c,art[pose.sheet??"actionSrc"],pose.rect,f.x,f.y,pose.rect[2]*scale,pose.rect[3]*scale,f.face);
  }
  if(m.effect==="rush" && active(f)){
    index=[0,1,2,1][Math.floor((f.frame-m.startup)/4)%4];reference=660;
  }else if(m.effect==="hookah" && f.frame>m.startup){
    index=Math.floor((f.frame-m.startup)/6)%2;reference=665;
  }
  if(index>=0 && art.motion){
    const r=art.motion[index],scale=f.cfg.height/reference;
    return blit(c,art.motionSrc,r,f.x,f.y,r[2]*scale,r[3]*scale,f.face);
  }
  if(f.state!=="super"){
    const g=poseGeometry(f),r=art.power,trim=art.trim??1,w=g.w*trim;
    return blit(c,art.src,[r[0],r[1],Math.round(r[2]*trim),r[3]],
      f.x+f.face*(w/2-g.w*g.pivot),f.y,w,g.h,f.face,art.trimCorner);
  }
  if(m.effect==="belly" && f.frame<=m.startup)return false;
  const rect=art.ultimate;
  const h=f.cfg.height*rect[3]/(art.ultimateReference??rect[3]);
  return abilitySprite(c,f.cfg,"ultimate",f.x,f.y,h*rect[2]/rect[3],h,f.face);
}
function glint(c,x,y,r,color){
  c.fillStyle=color;c.beginPath();
  for(let i=0;i<8;i++){const angle=i*Math.PI/4,dist=i%2?r*.17:r;
    c.lineTo(x+Math.cos(angle)*dist,y+Math.sin(angle)*dist);}
  c.closePath();c.fill();
}
function scalpLight(c,f,age){
  const g=poseGeometry(f),x=f.airCast?(g.x-f.x)*f.face:(.40-g.pivot)*g.w,y=f.airCast?g.y-f.y:-g.h*.975,r=21+4*Math.sin(age*.32);
  const glow=c.createRadialGradient(x,y,1,x,y,r*2);
  glow.addColorStop(0,"#fffee9");glow.addColorStop(.24,"#fff09aaf");glow.addColorStop(1,"#ffc44800");
  c.fillStyle=glow;c.fillRect(x-2*r,y-2*r,4*r,4*r);
  c.save();c.translate(x,y);c.rotate(-.35+age*.024);
  c.scale(1.6,.7);glint(c,0,0,r,"#fff8ca");c.restore();
  glint(c,x,y,r*.5,"white");glint(c,x+14,y-4,r*.27,"#fffde4");
}
function groundCracks(c,f,tick){
  const age=tick-f.crackAt;if(!(age>=0 && age<62))return;
  c.save();c.translate(f.crackX,FLOOR+2);c.globalAlpha=Math.min(1,(62-age)/19);
  c.scale(Math.min(1,(age+1)/5),1);
  for(let i=0;i<8;i++){
    const dir=i%2?1:-1,l=dir*(34+Math.floor(i/2)*15),d=(i%4-1.5)*4;
    c.beginPath();c.moveTo(0,0);c.lineTo(l*.23,d*.3+2);c.lineTo(l*.37,d*.2-1);
    c.lineTo(l*.63,d);c.lineTo(l*.76,d-2);c.lineTo(l,d+1);
    c.moveTo(l*.63,d);c.lineTo(l*.76,d+3);c.lineTo(l*.91,d+4);
    c.lineWidth=2.7;c.strokeStyle="#c68e65";c.stroke();
    c.lineWidth=1.5;c.strokeStyle="#261c29";c.stroke();
  }c.restore();
}
function superFocus(c,fight,camera){
  const casters=fight.f.filter((_,i)=>fight.focusMask & (1<<i));if(!casters.length)return;
  c.save();c.fillStyle="#160d36a8";c.fillRect(camera.x,-300,WORLD,900);
  for(const f of casters){
    const x=f.x,y=f.y-f.cfg.height*.62,r=90;
    const halo=c.createRadialGradient(x,y,4,x,y,r);
    halo.addColorStop(0,f.cfg.color);halo.addColorStop(1,"transparent");
    c.fillStyle=halo;c.fillRect(x-r,y-r,2*r,2*r);
  }c.restore();
}
function speech(c,f,text,camera){
  if(text==="Protesto!"){
    c.save();
    const x=clamp(f.x+f.face*15,camera.x+40,camera.x+WORLD/camera.zoom-40);
    c.translate(x,f.y-f.cfg.height-11);c.rotate(-.055);
    c.beginPath();
    for(let i=0;i<28;i++){
      const a=i*Math.PI/14,r=i%2?.79:1;
      c.lineTo(Math.cos(a)*38*r,Math.sin(a)*13*r);
    }
    c.closePath();c.fillStyle="#fff3d7";c.fill();c.lineWidth=1.3;c.strokeStyle="#462236";c.stroke();
    c.font="italic 900 12px system-ui";c.textAlign="center";c.textBaseline="middle";
    c.fillStyle="#ad203d";c.fillText("PROTESTO!",0,-.4);c.restore();return;
  }
  c.save();c.font="bold 10px Consolas, monospace";
  const w=c.measureText(text).width+14;
  const x=clamp(f.x-w/2,camera.x+4,camera.x+WORLD/camera.zoom-w-4);
  const y=f.y-f.cfg.height-23;
  c.fillStyle="#27182d";c.fillRect(x-2,y-2,w+4,22);
  c.fillStyle="#fff3cd";c.fillRect(x,y,w,18);
  c.beginPath();const tail=clamp(f.x,x+5,x+w-6);c.moveTo(tail-4,y+17);c.lineTo(tail,y+23);c.lineTo(tail+4,y+17);c.fill();
  c.fillStyle="#27182d";c.fillText(text,x+7,y+12);c.restore();
}
// Uma única fita acompanha o calcanhar; a cauda afina enquanto o pé sobe.
function kickTrail(c,h,reach,p,air){
  c.save();
  c.translate(0,-h*(air?.42:.51));
  c.scale(reach*(air?1.13:.96),h*(air?.43:.60));
  const tip=air?-1.37+2.16*p:.92-2.04*Math.min(1,p*1.35);
  const direction=air?-1:1, arc=(air?1.48:2.70)*Math.min(1,p*3);
  c.globalAlpha=Math.min(1,p*6,(1.08-p)*5);
  for(const [radius,width,color] of [[1,.22,"#f48c38"],[.98,.18,"#ffe6a6"],[.956,.133,"#fffdf2"]]){
    c.beginPath();
    for(let j=0;j<=24;j++){
      const t=j/24,a=tip+direction*t*arc;
      c.lineTo(Math.cos(a)*radius,Math.sin(a)*radius);
    }
    for(let j=24;j>=0;j--){
      const t=j/24,a=tip+direction*t*arc,r=radius-width*Math.sin(Math.PI*t)**.65;
      c.lineTo(Math.cos(a)*r,Math.sin(a)*r);
    }
    c.fillStyle=color;c.fill();
  }
  for(const offset of [.048,.10]){
    c.beginPath();
    for(let j=0;j<=14;j++){
      const a=tip+direction*(.1+j/19)*arc;
      c.lineTo(Math.cos(a)*(1+offset),Math.sin(a)*(1+offset));
    }
    c.lineWidth=.012;c.strokeStyle="#ffeecb";c.stroke();
  }
  c.restore();
}
function protestBurst(c,h,reach,age,duration){
  const t=Math.min(1,age/duration),spread=.45+.55*Math.min(1,age/4);
  c.save();c.translate(0,-h*.49);
  c.scale(reach*spread,h*.5*spread);
  c.globalAlpha=(1-t)**.8;
  const glow=c.createRadialGradient(0,0,.05,0,0,1.03);
  glow.addColorStop(0,"#fff4e533");glow.addColorStop(.64,"#da497d16");
  glow.addColorStop(.86,"#ff73697b");glow.addColorStop(1,"#ffb8a900");
  c.fillStyle=glow;c.fillRect(-1.03,-1.03,2.06,2.06);
  for(let i=0;i<24;i++){
    const a=i*Math.PI/12, end=.87+.12*Math.sin(i*5.8+1.3),start=.38+t*.47+(i%3)*.06;
    c.save();c.rotate(a);
    c.beginPath();c.moveTo(start,.015);c.lineTo(end,-.035);c.lineTo(end+.06,-.014);
    c.lineTo(start+.04,.038);c.closePath();
    c.fillStyle=i%3?"#ffd1b1":"#fff9ea";c.fill();c.restore();
  }
  c.restore();
}
function drawAbilityEffects(c,f,camera,tick){
  if(tick<f.speechUntil)speech(c,f,f.speech,camera);
  if(f.haste){
    c.save();c.translate(f.x,f.y);c.fillStyle="#ffdf78";c.globalAlpha=.65;
    for(let i=0;i<3;i++){const step=(tick+i*14)%42;glint(c,(i-1)*f.cfg.width*.5,-step*1.6,2.4,"#ffdf78");}c.restore();
  }
  const m=f.move;if(!m?.effect)return;
  const age=f.frame-m.startup,h=f.cfg.height;
  c.save();c.translate(f.x,f.y);c.scale(f.face,1);
  if(m.effect==="podWaves" && active(f)){
    const b=abilityBox(f),cx=(b.x+b.w/2-f.x)*f.face,cy=b.y+b.h/2-f.y;
    c.lineCap="round";
    for(let j=0;j<13;j++){
      const a=-1.85+j*.31,swirl=age*.22+j;
      const x=cx+Math.cos(a)*b.w*.29-4,y=cy+Math.sin(a)*b.h*.40;
      const radius=b.w*(.17+.035*Math.sin(swirl));
      const mist=c.createRadialGradient(x,y,0,x,y,radius);
      mist.addColorStop(0,"#eadcf2aa");mist.addColorStop(.6,"#c1a3d46e");mist.addColorStop(1,"#b598cc00");
      c.fillStyle=mist;c.fillRect(x-radius,y-radius,radius*2,radius*2);
    }
    for(let i=0;i<4;i++){
      c.strokeStyle=["#ad8cc63b","#e0c9ee68","#c4b3da99","#fff2fbce"][i];
      c.lineWidth=9-i*2;
      c.beginPath();
      c.ellipse(cx-i*4,cy,b.w*.32,b.h*.42,0,-1.9,1.9);
      c.stroke();
    }
  }
  if(m.effect==="protest" && age>0)protestBurst(c,h,m.reach,age,m.active+m.recovery);
  if((m.effect==="crescent" || m.effect==="diveCrescent") && active(f)){
    kickTrail(c,h,m.reach,age/m.active,m.effect==="diveCrescent");
  }
  if(active(f)){
    if(m.effect==="cone"){
      const art=f.cfg.sprite.abilitySheet,g=poseGeometry(f);
      const length=m.reach*Math.min(1,age/5),origin=(g.x-f.x)*f.face;
      for(let i=0;i<13;i++){
        const t=((i/13+age*.045)%1),w=9+26*t;
        c.globalAlpha=.9-.43*t;
        blit(c,art.src,art.puff,origin+length*t,g.y-f.y+3+Math.sin(i*2+age*.15)*t*11,w,w*art.puff[3]/art.puff[2]);
      }
    }else if(m.effect==="cat"){
      const box=abilityBox(f),origin=((f.face>0?box.x:box.x+box.w)-f.x)*f.face;c.fillStyle="#ffd54a";
      for(let i=0;i<24;i++){
        const t=(i/24+age*.04)%1;c.beginPath();
        c.ellipse(origin+t*m.reach,box.y+box.h/2-f.y+Math.sin(i*2.4+age*.2)*2,7,1.6,0,0,Math.PI*2);c.fill();
      }
    }else if(m.effect==="shine"){
      scalpLight(c,f,age);
    }else if(m.effect==="gust"){
      const {start,end,noseY,drop,spread}=gustGeometry(f);
      const windY=(t,lane)=>noseY+(drop+lane*spread)*t+Math.sin(12*t-age*.6+lane)*3*t;
      const fade=c.createLinearGradient(start,0,end,0);
      fade.addColorStop(0,"#ffffffad");fade.addColorStop(.45,"#c6f6ffab");fade.addColorStop(1,"#b0eeff10");
      c.fillStyle=fade;
      for(const lane of [-1,-.45,.2,.9]){
        c.beginPath();c.moveTo(start,noseY);
        for(let i=1;i<=20;i++){const t=i/20;c.lineTo(start+(end-start)*t,windY(t,lane));}
        for(let i=19;i>=0;i--){const t=i/20;c.lineTo(start+(end-start)*t,windY(t,lane)+3*Math.sin(t*Math.PI));}
        c.fill();
      }
      c.strokeStyle="#ebffff";c.lineWidth=1.4;
      for(let i=0;i<9;i++){
        const t=(i*.117+age*.065)%1, tail=Math.max(0,t-.055);
        const lane=Math.sin(i*2.3);
        c.beginPath();c.moveTo(start+(end-start)*tail,windY(tail,lane));
        c.lineTo(start+(end-start)*t,windY(t,lane));c.stroke();
      }
    }
  }
  c.restore();
}
// A ponta do tridente acompanha a caixa de dano. O cabo é apenas visual.
function drawTrident(c,src,x,y,angle){
  c.save();c.translate(x,y);c.rotate(angle+Math.PI/2);
  c.shadowColor="#ff3424";c.shadowBlur=12;
  blit(c,src,[1944,0,164,724],0,115,164*135/724,135);
  c.restore();
}
function drawExu(c,f,camera){
  const age=f.frame-f.move.startup;
  const alpha=clamp(Math.min(f.frame/9,(21-age)/13),0,1);
  if(!alpha)return;
  const src=f.cfg.sprite.abilitySheet.propSrc;
  const origin=exuOrigin(f),left=camera.x,right=left+WORLD/camera.zoom;
  // Mantém o rosto visível quando a invocação acontece no canto.
  const x=clamp(origin.x-f.face*35,left+62,right-62);
  const y=Math.max(FLOOR-219,origin.y-47)+26*(1-alpha);
  c.save();c.globalAlpha*=alpha;c.translate(x,y);c.scale(f.face,1);
  const aura=c.createRadialGradient(0,97,5,0,97,160);
  aura.addColorStop(0,"#ff5a2dbb");aura.addColorStop(.6,"#a9002399");aura.addColorStop(1,"#82001900");
  c.fillStyle=aura;c.fillRect(-160,-63,320,320);
  const k=.29;
  const rect=age<=-3?[0,0,778,724]:[810,0,1000,724];
  blit(c,src,rect,rect[2]*k/2-126,724*k,rect[2]*k,724*k);
  if(age<=0){
    // Conduz a ponta até a origem física do disparo, inclusive no canto.
    const swing=clamp((age+4)/4,0,1);
    const tipX=29+((origin.x-x)*f.face-29)*swing;
    const tipY=-2+(origin.y-y+2)*swing;
    drawTrident(c,src,tipX,tipY,-.34*(1-swing));
    if(!swing)blit(c,src,[204,56,77,52],-56,108*k,77*k,52*k);
  }
  c.restore();
}
function drawTarot(c,s){
  const colors=["#52ffe5","#db99ff","#ffd66c"];
  c.save();c.translate(s.x+s.w/2,s.y+s.h/2);
  c.rotate(s.age*.17*Math.sign(s.v)+s.index*2);
  c.shadowColor=colors[s.index];c.shadowBlur=12;
  c.fillStyle="#251536";c.strokeStyle="#ffe199";c.lineWidth=1;
  c.fillRect(-6.5,-10,13,20);c.strokeRect(-6.5,-10,13,20);
  c.shadowBlur=0;c.strokeStyle=colors[s.index];c.lineWidth=.6;c.strokeRect(-5,-8.5,10,17);
  c.fillStyle=colors[s.index];c.font="bold 10px serif";c.textAlign="center";c.textBaseline="middle";
  c.fillText(["☾","✦","☀"][s.index],0,0);
  c.restore();
}
function drawAbilityShot(c,s,t){
  c.save();
  // The glow follows the painted silhouette, even for transparent smoke and flags.
  const dx=Math.sign(s.v),cx=s.x+s.w/2,cy=s.y+s.h/2;
  if(!["crowd","hookah","duckDrop","podCloud","exu","tarot"].includes(s.art)){
    const tail=cx-dx*s.w*1.2;
    const streak=c.createLinearGradient(tail,cy,cx,cy);
    streak.addColorStop(0,"#ffd56b00");streak.addColorStop(1,"#fff7bb");
    c.fillStyle=streak;c.beginPath();c.moveTo(tail,cy+2);
    c.lineTo(cx,cy-4);c.lineTo(cx,cy+4);c.closePath();c.fill();
  }
  c.shadowColor="#fff2b3";c.shadowBlur=6;c.shadowOffsetX=0;c.shadowOffsetY=0;
  drawShotArtwork(c,s,t);c.restore();
}
function drawShotArtwork(c,s,t){
  const cfg=s.owner.cfg,face=Math.sign(s.v),x=s.x+s.w/2,y=s.y+s.h;
  if(s.art==="tarot")return drawTarot(c,s);
  if(s.art==="exu"){
    const angle=Math.atan2(s.vy,Math.abs(s.v))*Math.min(1,s.age/5);
    return drawTrident(c,cfg.sprite.abilitySheet.propSrc,x,y-s.h/2,s.v<0?Math.PI-angle:angle);
  }
  if(s.art==="duck" || s.art==="duckDrop"){
    const duck=cfg.sprite.duckSprite;
    if(duck){
      const scale=Math.min(s.w/duck.rect[2],s.h/duck.rect[3]);
      if(blit(c,duck.src,duck.rect,x,y,duck.rect[2]*scale,duck.rect[3]*scale,face||s.owner.face))return;
    }
    c.save();c.translate(x,y);c.scale((face||s.owner.face)*s.w/40,s.h/36);
    c.strokeStyle="#6d411f";c.lineWidth=1.2;c.fillStyle="#ffd933";
    c.beginPath();c.moveTo(-18,-18);c.quadraticCurveTo(-8,-12,1,-18);
    c.bezierCurveTo(-3,-37,19,-40,17,-22);c.quadraticCurveTo(22,-2,1,-1);
    c.quadraticCurveTo(-17,1,-18,-18);c.fill();c.stroke();
    c.fillStyle="#ea8530";c.beginPath();c.ellipse(17,-23,4.6,2.5,-.14,0,Math.PI*2);c.fill();
    c.fillStyle="#211a25";c.beginPath();c.arc(12,-28,1.7,0,Math.PI*2);c.fill();
    c.strokeStyle="#de961b";c.beginPath();c.ellipse(-3,-12,7,4,-.22,0,Math.PI);c.stroke();c.restore();return;
  }
  if(s.art==="podCloud"){
    c.save();c.translate(x,y-s.h/2);
    for(let i=0;i<9;i++){
      const a=i*2.4+s.age*.028,cx=Math.cos(a)*s.w*.24,cy=Math.sin(a)*s.h*.22,r=s.h*.3;
      const glow=c.createRadialGradient(cx,cy,0,cx,cy,r);
      glow.addColorStop(0,"#f5e4fbeb");glow.addColorStop(.57,"#d3bdddce");glow.addColorStop(1,"#9582b100");
      c.fillStyle=glow;c.fillRect(cx-r,cy-r,2*r,2*r);
    }c.restore();return;
  }
  if(s.art==="cannon"){
    c.fillStyle="#f8b55a";c.fillRect(x-face*10-6,y-s.h*.65,13,4);
    c.fillStyle="#232439";c.strokeStyle="#edb77f";c.lineWidth=1.5;
    c.beginPath();c.arc(x,y-s.h/2,s.w/2,0,Math.PI*2);c.fill();c.stroke();return;
  }
  const art=cfg.sprite.abilitySheet;
  if(s.art==="crowd"){
    // Each wave shares one travelling hitbox. Keep its front runner over that box.
    for(let i=2;i>=0;i--){
      const phase=s.age*.45+i*2, h=cfg.height*(1.29+i*.055);
      const px=x-face*i*25, foot=y-Math.abs(Math.sin(phase))*3-i*1.6;
      c.save();c.translate(px,foot);c.rotate(face*Math.sin(phase)*.032);
      abilitySprite(c,cfg,"prop",0,0,h*art.prop[2]/art.prop[3],h,face);
      c.scale(face,1);c.translate(-h*.05,-h*.84);c.rotate(-.18);
      c.strokeStyle="#ffcf72";c.lineWidth=1.45;c.beginPath();
      c.arc(-1,-1,3.2,-1.25,1.9);c.moveTo(-3.5,3.6);c.lineTo(2,-2.4);
      c.moveTo(-.2,-4.1);c.lineTo(4,-.7);c.stroke();c.restore();
    }return;
  }
  if(s.art==="hookah"){
    for(let i=2;i>=0;i--){
      const w=46-i*7+Math.sin(s.age*.22+i)*4,h=w*art.puff[3]/art.puff[2];
      const cy=y-s.h/2+Math.sin(s.age*.18+i)*4;
      blit(c,art.motionSrc,art.puff,x-face*i*9,cy+h/2,w,h,-face);
    }return;
  }
  if(s.art==="mirror"){
    c.save();c.translate(x,y-s.h/2);c.rotate(Math.sin(s.age*.22)*.46*face);
    abilitySprite(c,cfg,"mirror",0,17,27,34,face);c.restore();return;
  }
  if(s.art && abilitySprite(c,cfg,"prop",x,y,s.w,s.h,face))return;
  c.fillStyle=cfg.color;c.fillRect(s.x,s.y,s.w,s.h);
}
