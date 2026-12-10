const roster = [];
const PIXELS_PER_CM=.58;
const moves = {
  light: { startup: 4, active: 3, recovery: 9, reach: 38, damage: 6, push: 3 },
  airPunch: { pose:"airPunch", airborne:true, startup:3, active:5, recovery:12, reach:35, damage:8, push:4, boxTop:.27, boxHeight:.26 },
  heavy: { pose:"kick", startup: 9, active: 5, recovery: 18, reach: 61, damage: 13, push: 7, boxTop:.31, boxHeight:.24 },
  lowKick: { pose:"lowKick", startup:6, active:4, recovery:15, reach:53, damage:8, push:4, boxTop:.68, boxHeight:.26 },
  flyingKick: { pose:"flyingKick", airborne:true, startup:4, active:9, recovery:14, reach:54, damage:11, push:6, advance:3.4, boxTop:.53, boxHeight:.29 },
  uppercut: { pose:"uppercut", startup:8, active:7, recovery:19, reach:23, slashReach:18, damage:14, push:2, launch:9.4 }
};
// Packed rectangles are in pose order: stance, strikes, movement, guards, reactions, abilities.
function streetSprite(id,frames,upperFrames,boosted=false){
  const folder="assets/lutadores/"+id+"/";
  const src=folder+(boosted?"02-transformado.png":"01-lutador.png");
  const [stand,punch,kick,crouch,left,right,rise,land,block,lowBlock,hurt,fall,down,win,power,ultimate]=frames;
  const referenceHeight=stand[3];
  const upperSrc=folder+(boosted?"04-tecnicas-transformado.png":"03-tecnicas.png");
  const [coil,lift,finish,lowKick,airPunch,flyingKick]=upperFrames;
  const upperSheet={src:upperSrc,frames:[coil,lift,finish].map((rect,index)=>({
    rect,foot:rect[2]*.42,fist:[rect[2]*[.74,.88,.86][index],rect[3]*[.37,.22,.06][index]]
  }))};
  const ability=(rect,height,pivot)=>({rect,height,pivot});
  const poses={
    duck:ability(power,.96,.35),duckDrop:ability(ultimate,1.1,.45),
    barbell:ability(power,.95,.28),transform:ability(ultimate,1,.5),
    podCloud:ability(power,1,.47),podWaves:ability(ultimate,1,.45)
  };
  return {src,stand,punch,crouch,upperSheet,hurtPose:hurt,
    motion:{src,referenceHeight,walk:[left,stand,right,stand],jump:[rise,rise,land]},
    guardSheet:{src,referenceHeight,block,crouchBlock:lowBlock},
    strikes:{src,referenceHeight,kick},techniques:{src:upperSrc,referenceHeight:lift[3],lowKick,airPunch,flyingKick},
    reactions:{src,fall,down,defeat:down,win},abilitySheet:{src,poses}};
}
// Distâncias em pixels lógicos, tempos em passos de 1/60 s.
function character(config) {
  const height=config.heightCm ? config.heightCm*PIXELS_PER_CM : config.height??72;
  const basicMoves={...moves,...config.moves};
  if(config.basicDamageBonus){
    for(const [key,move] of Object.entries(basicMoves)){
      basicMoves[key]={...move,damage:move.damage+config.basicDamageBonus};
    }
  }
  if(config.startupScale || config.recoveryOffset){
    for(const key of ["light","heavy","lowKick","airPunch","flyingKick"]){
      const move=basicMoves[key];
      basicMoves[key]={...move,
        startup:Math.max(1,Math.round(move.startup*(config.startupScale??1))),
        recovery:Math.max(1,move.recovery+(config.recoveryOffset??0))};
    }
  }
  roster.push({ hp: 100, speed: 3, width: 30, jump: 12.45, airSpeed: config.speed ?? 3, power: 1,
    cooldown: 120, ...config, moves:basicMoves, height });
}
