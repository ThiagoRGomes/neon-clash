function blit(c,src,rect,x,y,w,h,face=1){
  const image=spriteImage(src);
  if(!image.complete || !image.naturalWidth)return false;
  c.save();c.translate(x,y);c.scale(face,1);
  c.drawImage(image,...rect,-w/2,-h,w,h);c.restore();return true;
}
function abilitySprite(c,cfg,key,x,y,w,h,face=1){
  const art=cfg.sprite?.abilitySheet, rect=art?.[key];
  if(!rect)return false;
  const scale=Math.min(w/rect[2],h/rect[3]);
  return blit(c,art[key+"Src"]||art.src,rect,x,y,rect[2]*scale,rect[3]*scale,face);
}
function drawAbilityFighter(c,f){
  const m=f.move, art=f.cfg.sprite?.abilitySheet;
  if(!m?.effect || !art)return false;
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
      f.x+f.face*(w/2-g.w*g.pivot),f.y,w,g.h,f.face);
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
  c.save();c.font="bold 10px Consolas, monospace";
  const w=c.measureText(text).width+14;
  const x=clamp(f.x-w/2,camera.x+4,camera.x+WORLD/camera.zoom-w-4);
  const y=f.y-f.cfg.height-23;
  c.fillStyle="#27182d";c.fillRect(x-2,y-2,w+4,22);
  c.fillStyle="#fff3cd";c.fillRect(x,y,w,18);
  c.beginPath();const tail=clamp(f.x,x+5,x+w-6);c.moveTo(tail-4,y+17);c.lineTo(tail,y+23);c.lineTo(tail+4,y+17);c.fill();
  c.fillStyle="#27182d";c.fillText(text,x+7,y+12);c.restore();
}
function drawAbilityEffects(c,f,camera,tick){
  if(tick<f.speechUntil)speech(c,f,f.speech,camera);
  const m=f.move;if(!m?.effect)return;
  const age=f.frame-m.startup,h=f.cfg.height;
  c.save();c.translate(f.x,f.y);c.scale(f.face,1);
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
function drawAbilityShot(c,s,t){
  c.save();
  // The glow follows the painted silhouette, even for transparent smoke and flags.
  const dx=Math.sign(s.v),cx=s.x+s.w/2,cy=s.y+s.h/2;
  if(s.art!=="crowd" && s.art!=="hookah"){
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
