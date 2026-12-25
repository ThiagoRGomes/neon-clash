const canvas=document.querySelector("#stage"), ctx=canvas.getContext("2d");
const scenery=document.createElement("canvas"); scenery.width=480; scenery.height=180;
function paintCity(){
  const c=scenery.getContext("2d");
  let seed=601; const random=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
  const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h);};
  const line=(x,y,X,Y,color)=>{const steps=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let i=0;i<=steps;i++)rect(x+(X-x)*i/steps,y+(Y-y)*i/steps,1,1,color);};
  const sky=c.createLinearGradient(0,0,0,148);sky.addColorStop(0,"#231b50");sky.addColorStop(.43,"#75406d");sky.addColorStop(.8,"#f08486");sky.addColorStop(1,"#f6a57f");rect(0,0,480,180,sky);
  for(let i=0;i<105;i++)rect(random()*480,random()*80,1,1,"#e7c6e6");
  for(let y=-32;y<=32;y++){
    if(y>2 && (y+32)%7<Math.ceil((y+4)/10))continue;
    const w=Math.floor(Math.sqrt(32*32-y*y));rect(340-w,65+y,w*2,1,y<0?"#ffd0ab":"#ff9c91");
  }
  for(let i=0;i<50;i++)rect(random()*480,37+random()*68,6+random()*35,1,"#ef9da533");
  for(let layer=0;layer<3;layer++){
    let x=-2;
    while(x<480){
      const w=8+Math.floor(random()*15), h=12+random()*36+layer*4, y=137-h+layer*2;
      const color=["#986083","#65456d","#38304f"][layer];rect(x,y,w,h+10,color);
      rect(x+2,y-3,w-5,4,color); if(random()>.58)rect(x+w*.6,y-10,1,9,color);
      for(let j=y+5;j<137;j+=5)for(let k=x+2;k<x+w-2;k+=4)if(random()>.64)rect(k,j,2,1,["#c67c95","#a46b93","#c78a9a"][layer]);
      x+=w+1;
    }
  }
  function tower(x,y,w,h,sign){
    rect(x,y,w,h,"#211d37");rect(x+2,y+2,w-5,2,"#604466");rect(x+w-4,y+4,3,h-4,"#4a3352");
    for(let j=y+7;j<y+h-2;j+=6)for(let k=x+3;k<x+w-5;k+=5)rect(k,j,3,2,random()>.68?"#e498ac":"#41304d");
    rect(x+3,y-6,w*.44,6,"#292039");rect(x+7,y-16,1,12,"#332740");
    if(sign){rect(x+4,y+13,9,35,"#32233d");rect(x+5,y+14,7,33,"#ac477b");for(let i=0;i<4;i++){rect(x+6,y+17+i*7,5,1,"#ffc6ce");rect(x+7,y+17+i*7,1,5,"#ffc6ce");rect(x+6,y+20+i*7,4,1,"#ffc6ce");}}
  }
  tower(-9,46,40,99,true);tower(31,91,27,55,false);tower(426,62,36,84,true);tower(460,36,30,110,false);
  for(const x of [10,86,404,470]){rect(x,86,2,58,"#282036");rect(x-4,87,10,2,"#302239");}
  for(const [a,b] of [[10,86],[404,470]]) for(let x=a;x<=b;x++){const t=(x-a)/(b-a);rect(x,88+Math.sin(t*Math.PI)*6,1,1,"#32203c");}
  rect(0,143,480,8,"#2d223c");rect(0,143,480,1,"#c27a96");
  for(let x=0;x<480;x+=19){rect(x,136,2,8,"#392840");}rect(0,137,480,1,"#77546e");
  rect(0,151,480,29,"#30273f");rect(0,151,480,2,"#9c6781");
  for(let x=-400;x<850;x+=28)line(240+(x-240)*.58,153,x,180,"#4e3955");
  for(const y of [155,161,170,179])rect(0,y,480,1,"#593d58");
  for(let x=3;x<480;x+=11)rect(x,147,6,1,"#895970");
}
paintCity();
const sheets=new Map();
function imageUrl(src){return window.imageUrls?.[src]??src;}
function spriteImage(src){
  if(!sheets.has(src)){
    const img=new Image();
    const url=imageUrl(src);
    if(url!==src)img.addEventListener("error",()=>{img.src=src;},{once:true});
    img.src=url;
    sheets.set(src,img);
  }
  return sheets.get(src);
}
function motionFrame(f,motion){
  if(!motion || f.move || f.stun || f.crouch) return null;
  if(f.y<FLOOR){
    const phase=f.vy < -2.5 ? 0 : f.vy > 2.5 ? 2 : 1;
    return motion.jump[phase];
  }
  if(f.state!=="walk") return null;
  const step=Math.floor(f.walkDistance/(f.cfg.height*(motion.stepLength??.22)));
  const count=motion.walk.length===3?4:motion.walk.length;
  const phase=((step%count)+count)%count;
  return motion.walk[motion.walk.length===3?[0,1,2,1][phase]:phase];
}
function drawUppercut(c,f,art){
  if(!art.upperSheet || f.frame>f.move.startup+f.move.active+8)return false;
  const img=spriteImage(art.upperSheet.src);
  if(!img.complete || !img.naturalWidth)return false;
  const pose=uppercutPose(f);
  c.save();
  c.imageSmoothingEnabled=true; c.imageSmoothingQuality="high";
  c.translate(f.x,f.y); c.scale(f.face,1);
  c.drawImage(img,...pose.rect,pose.left,-pose.height,pose.width,pose.height);
  c.restore();
  return true;
}
// Rastro visual calculado pelo quadro, inclusive ao rebobinar a luta online.
function drawPodTrail(c,x,y,direction,elapsed,duration){
  const phase=elapsed/(duration-1);
  const strength=Math.sin(Math.PI*phase);
  if(strength<.01)return;
  c.save();
  c.translate(x,y);
  c.scale(-direction,1);
  const mist=c.createRadialGradient(0,0,0,0,0,1);
  mist.addColorStop(0,"#f9eaff");
  mist.addColorStop(.38,"#d892ff");
  mist.addColorStop(1,"rgba(153,52,245,0)");
  c.fillStyle=mist;
  for(let i=0;i<24;i++){
    const u=i/23, r=2+8*u;
    c.save();
    c.translate(u*(24+42*strength),-u*14+u*5*Math.sin(u*10-phase*8));
    c.scale(r*1.5,r);
    c.globalAlpha*=strength*(1-u)*.6;
    c.fillRect(-1,-1,2,2);
    c.restore();
  }
  c.restore();
}
function drawRoll(c,f,art){
  // Sem sequência própria de recuo, inverte os quadros do avanço.
  const steps=defaultDashSteps, elapsed=steps.length-1-f.dash;
  const retreat=f.dashDir!==f.face;
  const tick=retreat?f.dash:elapsed;
  const pose=retreat && art.roll.retreat
    ? art.roll.frames[art.roll.retreat[elapsed]]
    : art.roll.frames.find(frame=>tick<frame.until);
  const img=spriteImage(pose.rect?art.roll.src:art.src);
  if(!img.complete || !img.naturalWidth)return false;
  const rect=pose.rect??art.crouch;
  const scale=f.cfg.height/art.roll.reference;
  const scaleX=pose.scaleX??art.roll.scaleX??(pose.rect?1.06:1);
  const h=pose.height*scale,w=h*rect[2]/rect[3]*scaleX;
  c.save();
  const lift=art.roll.lift?.[tick]??pose.lift??0;
  let offset=(pose.offset??0)*scale;
  if(pose.palmX!==undefined){
    // A palma permanece no meio do percurso enquanto o corpo gira sobre ela.
    const remaining=steps.slice(0,f.dash).reduce((sum,d)=>sum+d,0);
    const halfway=steps.reduce((sum,d)=>sum+d,0)/2;
    offset=(f.dashDir===f.face?1:-1)*(remaining-halfway)+w*(.5-pose.palmX/rect[2]);
  }
  c.translate(f.x+f.face*offset,f.y-lift*scale-h/2);
  c.scale(pose.mirror?-f.face:f.face,1);
  if(art.roll.angle)c.rotate(art.roll.angle[tick]*Math.PI/180);
  c.drawImage(img,...rect,-w/2,-h/2,w,h);
  if(pose.pod)drawPodTrail(c,w*(pose.pod[0]/rect[2]-.5),h*(pose.pod[1]/rect[3]-.5),
    retreat?-1:1,elapsed,steps.length);
  c.restore();
  return true;
}
function drawIllustration(c,f,t){
  const art=f.strength && f.cfg.boostedSprite || f.cfg.sprite;
  if(!art) return false;
  if(f.state==="dash" && art.roll && drawRoll(c,f,art))return true;
  if(f.move?.pose==="uppercut" && drawUppercut(c,f,art))return true;
  const reaction=art.reactions?.[f.state];
  if(reaction){
    const sheet=spriteImage(art.reactions.src);
    if(sheet.complete && sheet.naturalWidth){
      const [x,y,w,h]=reaction;
      const scale=art.reactions.referenceHeight
        ? f.cfg.height/art.reactions.referenceHeight
        : f.cfg.height*(f.state==="win"?1.14/h:1.04/w);
      const width=w*scale, height=h*scale;
      c.save();
      c.imageSmoothingEnabled=true; c.imageSmoothingQuality="high";
      c.translate(clamp(f.x,width/2,WORLD-width/2),f.y);
      c.scale(f.face,1);
      if(f.state==="fall")c.rotate(clamp(f.vy*.016,-.12,.18)*-1);
      if(f.state==="win")c.scale(1,1+.007*Math.sin(t*.13));
      if(f.flash)c.filter="brightness(1.4)";
      c.drawImage(sheet,x,y,w,h,-width/2,-height,width,height);
      c.restore();
      return true;
    }
  }
  if(f.stun>0 && !f.blockRecoil && art.hurtPose){
    const r=art.hurtPose,k=f.cfg.height/art.stand[3];
    return blit(c,art.src,r,f.x-f.face*2,f.y,r[2]*k,r[3]*k,f.face);
  }
  if(f.stun>0 && !f.blockRecoil && art.hurt){
    const sheet=spriteImage(art.hurt.src);
    if(sheet.complete && sheet.naturalWidth){
      const w=sheet.naturalWidth/art.hurt.frames,h=sheet.naturalHeight;
      const frame=((f.receivedHits||1)-1)%art.hurt.frames;
      const scale=f.cfg.height/art.hurt.referenceHeight;
      c.save();
      c.translate(f.x-f.face*3*f.flash/7,f.y);
      c.scale(f.face*scale,scale);
      if(f.flash)c.filter="brightness(1.12)";
      c.drawImage(sheet,frame*w,0,w,h,-w/2,-h,w,h);
      c.restore();return true;
    }
  }
  const striking=f.move && f.frame>f.move.startup && f.frame<=f.move.startup+f.move.active+3;
  const attack=striking && f.move.pose;
  const blocking=f.guard || (f.blockRecoil && (f.stun>0 || f.state==="stun"));
  const technique=blocking?(f.crouch?"crouchBlock":"block"):attack || (striking && "punch");
  const basePose=striking?"punch":f.crouch?"crouch":"stand";
  const baseSrc=basePose==="crouch" && art.crouchSrc || art.src;
  let rect=art[basePose], reference=art.stand[3], img=spriteImage(baseSrc);
  let anchor=basePose==="punch"?.38:.5, stretch=false, moving=false;

  const sheet=technique==="airPunch" && art.airSheet?art.airSheet:
    art.guardSheet?.[technique]?art.guardSheet:art.techniques?.[technique]?art.techniques:art.strikes;
  const frame=sheet?.[technique];
  const extra=sheet && spriteImage(sheet.src);
  if(frame && extra.complete && extra.naturalWidth){
    rect=frame; img=extra;
    reference=sheet.referenceHeight??(sheet===art.guardSheet?sheet.block[3]:sheet.kick[3]);
    if(technique==="crouchBlock")reference=sheet.crouchReferenceHeight??reference;
    if(attack && !blocking){
      anchor=({kick:.18,lowKick:.26,flyingKick:.28,airPunch:.36,uppercut:.44})[attack]??.4;
      stretch=attack!=="uppercut" && !sheet.naturalWidth;
    }
    anchor=sheet.anchors?.[technique]??anchor;
  }else{
    const motion=motionFrame(f,art.motion);
    const walking=f.y===FLOOR && f.state==="walk";
    const motionImg=motion && spriteImage((walking && art.motion.walkSrc)||art.motion.src);
    if(motionImg && motionImg.complete && motionImg.naturalWidth){
      rect=motion; reference=(walking && art.motion.walkReferenceHeight)||art.motion.referenceHeight; img=motionImg; moving=true;
    }
  }
  if(!img.complete || !img.naturalWidth) return false;
  const [x,y,w,h]=rect, scale=f.cfg.height/reference;
  const height=h*scale;
  const widthScale=blocking || f.crouch?1:(art.widthScale??1);
  const crouchScaled=attack && attack===sheet?.crouchScaledPose && rect===frame;
  const reach=striking?f.cfg.width/2-3+f.move.reach:0;
  const poseHeight=crouchScaled?art.crouch[3]*f.cfg.height/art.stand[3]:height;
  const width=crouchScaled?w*poseHeight/h:stretch?reach/((1-anchor)*widthScale):w*scale;
  if(crouchScaled)anchor=1-reach/(width*widthScale);
  const tuck=(moving || f.move?.airborne) && f.y<FLOOR?f.cfg.height-height:0;
  const recoil=blocking && f.stun>0?f.stun/5:0;
  const bob=!f.crouch && !blocking && !moving && !f.move && !f.stun && f.y===FLOOR?Math.sin(t*.09)*.65:0;
  c.save();
  c.imageSmoothingEnabled=true; c.imageSmoothingQuality="high";
  c.translate(f.x,f.y-tuck); c.scale(f.face*widthScale,1);
  if(blocking) c.rotate(-.08*recoil);
  else{
    const lean=f.stun>0?-.08:f.state==="dash"?.14:0;
    c.transform(1,0,-lean,1,0,0);
  }
  if(blocking && img===extra && sheet?.brightness)c.filter="brightness("+sheet.brightness+")";
  else if(f.flash) c.filter=blocking?"brightness(1.45)":"brightness(2.3)";
  c.drawImage(img,x,y,w,h,-width*anchor,-poseHeight+bob,width,poseHeight-bob);
  c.restore();
  return true;
}
function drawFighter(f,t,c=ctx){
  const cfg=f.cfg, b=body(f);
  if(cfg.render){cfg.render(c,f,t);return;}
  if(drawIllustration(c,f,t)) return;
  c.save();c.translate(Math.round(f.x),Math.round(f.y));c.scale(f.face*b.w/32,b.h/72);
  const bob=f.y===FLOOR && !f.move ? Math.round(Math.sin(t*.09)*1.5):0;
  const r=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h);};
  const ink="#201c35",tone=f.flash?"#fff6e4":cfg.color,shade=f.flash?"#c7ffff":cfg.shade,skin="#df9e92";
  const step=f.state==="walk"?Math.round(Math.sin(t*.35)*5):0;
  r(-15-step,-26,12,22,ink);r(3+step,-25,12,23,ink);r(-13-step,-24,8,13,shade);r(5+step,-23,7,13,shade);
  r(-20-step,-6,16,6,ink);r(3+step,-6,18,6,ink);r(-19-step,-3,14,2,tone);r(5+step,-3,15,2,tone);
  c.translate(0,bob);r(-15,-48,27,22,ink);r(-12,-49,19,18,shade);r(-10,-49,12,10,tone);r(-14,-30,27,4,tone);
  r(-9,-69,21,20,ink);r(-6,-65,17,13,skin);r(-9,-70,17,7,ink);r(-5,-73,10,4,ink);r(-9,-65,22,4,tone);r(-15,-62,8,4,shade);r(7,-60,4,2,ink);
  r(-18,-47,10,13,ink);r(-18,-42,9,7,shade);r(-17,-39,12,7,ink);r(-15,-39,8,4,tone);
  const ext=f.move && active(f)?Math.round(f.move.reach*32/b.w):0;
  if(ext){r(4,-48,ext+11,10,ink);r(5,-46,ext+6,5,shade);r(ext+6,-49,10,10,tone);}
  else{r(7,-44,11,11,ink);r(11,-49,10,13,ink);r(13,-50,9,8,tone);r(15,-50,5,2,"#fff3eb");}
  c.restore();
}
let particles=[],shake=0;
function preloadFighter(character){
  spriteImage(character.sprite.src);
  for(const art of [character.sprite,character.boostedSprite]){
    if(!art?.roll)continue;
    const dash=spriteImage(art.roll.src);
    dash.fetchPriority="high";
    dash.decode?.().catch(()=>{}); // A imagem pode estar mudando de WebP para PNG.
  }
  if(character.sprite.guardSheet)spriteImage(character.sprite.guardSheet.src);
  if(character.castFrames)spriteImage("assets/lutadores/"+character.id+"/05-conjuracao.png");
  if(character.sprite?.duckSprite)spriteImage(character.sprite.duckSprite.src);
  if(character.airCastSheet)spriteImage(character.airCastSheet.src);
  if(character.sprite?.motion){
    spriteImage(character.sprite.motion.src);
    if(character.sprite.motion.walkSrc)spriteImage(character.sprite.motion.walkSrc);
  }
  if(character.sprite?.reactions)spriteImage(character.sprite.reactions.src);
  if(character.sprite?.hurt)spriteImage(character.sprite.hurt.src);
  if(character.sprite?.upperSheet)spriteImage(character.sprite.upperSheet.src);
  if(character.sprite?.abilitySheet)spriteImage(character.sprite.abilitySheet.src);
  for(const art of [character.sprite,character.boostedSprite]){
    if(art && art===character.boostedSprite){
      for(const sheet of [art,art.guardSheet,art.motion,art.upperSheet])if(sheet?.src)spriteImage(sheet.src);
      if(art.motion?.walkSrc)spriteImage(art.motion.walkSrc);
    }
    for(const pose of Object.values(art?.abilitySheet?.poses??{})){
      if(pose.src)spriteImage(pose.src);
    }
  }
  for(const key of ["airPower","airUltimate","airRelease"]){
    const pose=character.sprite?.abilitySheet?.[key];if(pose)spriteImage(pose.src);
  }
  for(const key of ["ultimateSrc","motionSrc","propSrc","mirrorSrc","actionSrc","groundSrc"]){
    const src=character.sprite?.abilitySheet?.[key];if(src)spriteImage(src);
  }
}
function spark(hit){
  shake=Math.max(shake,hit.blocked?1:hit.heavy?4:2);
  if(hit.strengthHit){
    particles.push({shock:true,x:hit.x,y:hit.y,vx:0,vy:0,life:10});
  }
  if(hit.bloodDirection){
    const count=hit.heavy?5:3;
    for(let i=0;i<count;i++)particles.push({blood:true,x:hit.x,y:hit.y,
      vx:hit.bloodDirection*(1.4+Math.random()*2.8),vy:-1.3-Math.random()*2.5,
      life:9+Math.random()*6,color:i%2?"#ab2636":"#db3644"});
  }
  for(let i=0;i<(hit.bloodDirection?5:12);i++)particles.push({x:hit.x,y:hit.y,vx:(Math.random()-.5)*10,vy:(Math.random()-.65)*8,life:8+Math.random()*7,color:hit.blocked?"#82efff":i%2?"#ffe5ab":"#ff9d99"});
}
function ageEffects(){shake*=.74;particles=particles.filter(p=>--p.life>0);for(const p of particles){p.x+=p.vx;p.y+=p.vy;p.vy+=.3;}}
function drawUppercutSlash(c,f){
  const m=f.move;
  if(m?.pose!=="uppercut" || !m.slashReach)return;
  const age=f.frame-m.startup;
  if(age<1 || age>m.active+4)return;
  const windup=uppercutPose(f,m.startup);
  const fist=uppercutPose(f,m.startup+Math.min(age,m.active));
  const tip=fist.x+m.slashReach;
  const tailY=-windup.y-(fist.y-windup.y)*clamp((age-3)/(m.active+2),0,.88);
  const middleY=(tailY-fist.y)/2;
  c.save();
  c.translate(f.x,f.y);c.scale(f.face,1);
  c.globalAlpha=clamp((m.active+5-age)/6,0,1);
  c.beginPath();c.moveTo(windup.x,tailY);
  c.quadraticCurveTo(tip+7,middleY,tip,-fist.y);
  c.quadraticCurveTo(tip-6,middleY,windup.x,tailY);
  c.fillStyle=f.cfg.color;c.fill();
  c.beginPath();c.moveTo(windup.x,tailY);
  c.quadraticCurveTo(tip+7,middleY,tip,-fist.y);
  c.strokeStyle="#fff4dd";c.lineWidth=1.3;c.stroke();
  c.restore();
}
// Composite just the fighter, so sparks and scenery keep their own edges.
const fighterLayer=document.createElement("canvas"), rimLayer=document.createElement("canvas");
let displayWidth=canvas.clientWidth,displayHeight=canvas.clientHeight;
new ResizeObserver(([entry])=>{
  displayWidth=entry.contentRect.width;displayHeight=entry.contentRect.height;
}).observe(canvas);
function resizeArena(viewHeight,portrait){
  const pixels=displayWidth*(window.devicePixelRatio||1);
  const width=Math.round(portrait?clamp(pixels,540,900):clamp(pixels,WORLD,WORLD*(touchLayout.matches?1.5:2.5)));
  const height=Math.round(width*viewHeight/WORLD);
  if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height;}
  return width/WORLD;
}
function outlinedFighter(c,f,t){
  const density=touchLayout.matches?2:Math.ceil(Math.min(4,2.15*canvas.width/WORLD));
  for(const layer of [fighterLayer,rimLayer]){
    if(layer.width!==320*density){layer.width=320*density;layer.height=220*density;}
  }
  const ink=fighterLayer.getContext("2d"),rim=rimLayer.getContext("2d");
  ink.clearRect(0,0,fighterLayer.width,fighterLayer.height);ink.save();
  ink.imageSmoothingEnabled=true;ink.imageSmoothingQuality="high";
  ink.scale(density,density);ink.translate(160-f.x,175-f.y);
  if(!drawAbilityFighter(ink,f))drawFighter(f,t,ink);
  ink.restore();
  rim.clearRect(0,0,rimLayer.width,rimLayer.height);rim.drawImage(fighterLayer,0,0);
  rim.globalCompositeOperation="source-in";rim.fillStyle="#000";rim.fillRect(0,0,rimLayer.width,rimLayer.height);
  rim.globalCompositeOperation="source-over";
  const x=f.x-160,y=f.y-175;
  if(f.strength>0){
    c.save();c.shadowColor="#ffae39";
    c.shadowBlur=10+4*Math.sin(f.strength*.12);
    c.drawImage(rimLayer,x,y,320,220);c.restore();
  }
  for(const [dx,dy] of [[-1,0],[1,0],[0,-1],[0,1]])c.drawImage(rimLayer,x+dx,y+dy,320,220);
  c.drawImage(fighterLayer,x,y,320,220);
}
// Crop unused side margins in portrait without changing physics or stretching the art.
function framePortrait(fight,camera,height){
  const [a,b]=fight.f;
  const span=Math.abs(a.x-b.x)*camera.zoom;
  const width=clamp(span+215,Math.max(485,760*WORLD/height),WORLD);
  const center=((a.x+b.x)/2-camera.x)*camera.zoom;
  const left=clamp(center-width/2,0,WORLD-width);
  camera.x+=left/camera.zoom;
  camera.zoom*=WORLD/width;
  camera.floorY=360-height*.42;
}
function drawArena(fight,debug,t){
  if(!displayWidth || !displayHeight)return;
  const portrait=touchLayout.matches && portraitLayout.matches && (scene==="intro" || scene==="fight");
  const viewHeight=portrait?WORLD*displayHeight/displayWidth:["intro","fight","pause","round","victory"].includes(scene)?456:360;
  const density=resizeArena(viewHeight,portrait);ctx.save();ctx.scale(density,canvas.height/viewHeight);ctx.translate(0,viewHeight-360);ctx.translate(Math.round(Math.sin(t*2)*shake),Math.round(Math.cos(t)*shake*.5));
  if(portrait)ctx.clearRect(-20,340-viewHeight,WORLD+40,viewHeight+40);
  const background=fight.stage && spriteImage("assets/cenarios/"+fight.stage+".png");
  const loaded=background?.complete && background.naturalWidth;
  if(["modes","select","maps"].includes(scene)){
    ctx.imageSmoothingEnabled=true;
    ctx.drawImage(loaded?background:scenery,0,0,960,360);
    ctx.restore();return;
  }
  ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality="high";
  const camera=specialCamera(fight);
  if(portrait)framePortrait(fight,camera,viewHeight);
  ctx.translate(-camera.x*camera.zoom,camera.floorY-FLOOR*camera.zoom);
  ctx.scale(camera.zoom,camera.zoom);
  drawFightBackdrop(ctx,loaded?background:scenery,camera,viewHeight,fight.stage,portrait);
  if(fight.f.some(stoppingTime)){ctx.fillStyle="#39446e88";ctx.fillRect(0,0,WORLD,360);}
  superFocus(ctx,fight,camera);
  for(const f of fight.f)if(f.move?.effect==="exu")drawExu(ctx,f,camera);
  for(const f of fight.f)groundCracks(ctx,f,fight.tick);
  for(const f of fight.f){
    if(f.y>=FLOOR || !f.cfg.sprite?.hideAirShadow){
      ctx.fillStyle="#1c152caa";ctx.fillRect(f.x-f.cfg.width*.8,FLOOR-2,f.cfg.width*1.6,5);
    }
    if(f.move?.effect==="cannon"){
      const ship=caravelGeometry(f);abilitySprite(ctx,f.cfg,"prop",ship.x,ship.y,ship.w,ship.h,f.face);
    }
    ctx.save();
    if(f.state!=="defeat" && invulnerable(f) && Math.floor(fight.tick/4)%2)ctx.globalAlpha=.35;
    outlinedFighter(ctx,f.state==="win" && scene==="fight"?{...f,state:"idle"}:f,t);
    ctx.restore();
    if(fight.focusMask & (1<<fight.f.indexOf(f)))glint(ctx,f.x+f.face*f.cfg.width*.38,f.y-f.cfg.height*.8,13+3*Math.cos(fight.stop*.22),"#ffffde");
    drawAbilityEffects(ctx,f,camera,fight.tick);
    drawUppercutSlash(ctx,f);
    if(debug){const b=body(f);ctx.strokeStyle="#6eff88";ctx.strokeRect(b.x,b.y,b.w,b.h);
      if(active(f)&&!f.move.projectile){const a=attackBox(f);ctx.fillStyle="#ff405955";ctx.fillRect(a.x,a.y,a.w,a.h);ctx.strokeStyle="#ff4865";ctx.strokeRect(a.x,a.y,a.w,a.h);}}
  }
  for(const s of fight.shots){drawAbilityShot(ctx,s,t);if(debug){ctx.strokeStyle="#ff4865";ctx.strokeRect(s.x,s.y,s.w,s.h);}}
  for(const p of particles){
    if(p.shock){
      const age=10-p.life,r=5+age*2.6;
      ctx.save();ctx.globalAlpha=p.life/10;
      ctx.strokeStyle="#ffbd52";ctx.lineWidth=2.8;
      ctx.beginPath();ctx.ellipse(p.x,p.y,r,r*.77,-.2,0,Math.PI*2);ctx.stroke();
      ctx.strokeStyle="#fff1bd";ctx.lineWidth=1.8;
      ctx.beginPath();
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+.2,dx=Math.cos(a),dy=Math.sin(a);
        ctx.moveTo(p.x+dx*r,p.y+dy*r*.77);
        ctx.lineTo(p.x+dx*(r+7),p.y+dy*(r*.77+7));
      }
      ctx.stroke();ctx.restore();continue;
    }
    if(p.blood){
      if(p.y>=FLOOR)continue;
      ctx.globalAlpha=Math.min(1,p.life/4);ctx.lineCap="round";
      ctx.strokeStyle=p.color;ctx.lineWidth=1.45;ctx.beginPath();
      ctx.moveTo(p.x-p.vx*.85,p.y-p.vy*.85);ctx.lineTo(p.x,p.y);ctx.stroke();
      ctx.globalAlpha=1;
    }else{ctx.fillStyle=p.color;ctx.fillRect(p.x,p.y,4,3);}
  }
  ctx.restore();
}
