const WORLD=960, FLOOR=302, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
// Distância entre centros em que os dois ainda cabem no enquadramento de combate.
const MAX_FIGHTER_GAP=430;
function limitRetreat(a,b,oldA,oldB){
  const direction=Math.sign(b.x-a.x);
  const excess=Math.abs(b.x-a.x)-MAX_FIGHTER_GAP;
  if(excess<=0)return;
  const retreatA=Math.max(0,(oldA-a.x)*direction);
  const retreatB=Math.max(0,(b.x-oldB)*direction);
  const share=retreatA+retreatB?retreatA/(retreatA+retreatB):.5;
  a.x+=direction*excess*share;
  b.x-=direction*excess*(1-share);
}
const overlaps=(a,b)=>a.x<b.x+b.w && a.x+a.w>b.x && a.y<b.y+b.h && a.y+a.h>b.y;
function body(f){
  const h=f.cfg.height*(f.crouch?.64:1);
  return {x:f.x-f.cfg.width/2,y:f.y-h,w:f.cfg.width,h};
}
// Both the renderer and collision detection use the same planted foot and fist landmarks.
function uppercutPose(f,frame=f.frame){
  const m=f.move, age=frame-m.startup;
  const sheet=(f.strength && f.cfg.boostedSprite || f.cfg.sprite)?.upperSheet;
  const frames=sheet?.frames;
  const footX=f.cfg.width/2+4;
  if(!frames){
    const t=clamp(age/m.active,0,1);
    return {x:footX+t*m.reach,y:f.cfg.height*(.5+.58*t)};
  }
  let index=0;
  if(age>=1 && age<=m.active+8)index=1;
  if(age>=3 && age<=m.active+3)index=2;
  const drawing=frames[index];
  const scale=f.cfg.height/(sheet.referenceHeight??frames[1].rect[3]);
  const left=footX-drawing.foot*scale, height=drawing.rect[3]*scale;
  return {rect:drawing.rect,left,height,width:drawing.rect[2]*scale,
    x:left+drawing.fist[0]*scale,y:height-drawing.fist[1]*scale};
}
function attackBox(f, frame=f.frame) {
  const b=body(f), m=f.move;
  if(m.effect)return abilityBox(f);
  if(m.pose==="uppercut"){
    const fist=uppercutPose(f,frame), prior=uppercutPose(f,frame-1);
    const radius=f.cfg.height*.065;
    const near=Math.min(prior.x,fist.x)-radius;
    const far=Math.max(prior.x,fist.x)+radius+(m.slashReach??0);
    return {x:f.x+(f.face>0?near:-far),y:f.y-Math.max(fist.y,prior.y)-radius,
      w:far-near,h:Math.abs(fist.y-prior.y)+radius*2};
  }
  return {x:f.face>0?b.x+b.w-3:b.x-m.reach+3,y:b.y+b.h*(m.boxTop??.23),w:m.reach,h:b.h*(m.boxHeight??.5)};
}
function separate(a,b,oldA,oldB){
  const ba=body(a), bb=body(b);
  if(ba.y+ba.h<=bb.y || bb.y+bb.h<=ba.y) return;
  const dir=oldA===oldB ? (a.x<=b.x?1:-1) : Math.sign(oldB-oldA);
  const spacing=(ba.w+bb.w)/2, overlap=spacing-(b.x-a.x)*dir;
  if(overlap<=0) return;
  const intoA=Math.max(0,(a.x-oldA)*dir), intoB=Math.max(0,(oldB-b.x)*dir);
  const share=intoA+intoB>0 ? intoA/(intoA+intoB) : .5;
  const left=dir>0?a:b, right=dir>0?b:a;
  left.x=clamp(left.x-overlap*(dir>0?share:1-share),28,WORLD-28-spacing);
  right.x=left.x+spacing;
}
