function fightCamera(a,b){
  const zoom=1.70;
  const width=WORLD/zoom;
  return {zoom,x:clamp((a.x+b.x-width)/2,0,WORLD-width),floorY:342};
}
function specialCamera(fight){
  const base=fightCamera(...fight.f);
  if(!fight.focusMask || fight.stop<=0)return base;
  const both=fight.focusMask===3;
  const caster=fight.f[fight.focusMask===2?1:0];
  // Ease in, hold the caster in frame, then ease back before combat resumes.
  const ramp=clamp(Math.min(SPECIAL_FOCUS_TICKS-fight.stop+1,fight.stop)/12,0,1);
  const weight=ramp*ramp*(3-2*ramp);
  const distance=Math.abs(fight.f[0].x-fight.f[1].x);
  const peak=both?Math.min(base.zoom*1.22,WORLD/(distance+60)):base.zoom*1.26;
  const zoom=base.zoom+(peak-base.zoom)*weight;
  const center=base.x+WORLD/(2*base.zoom);
  const target=both?(fight.f[0].x+fight.f[1].x)/2:caster.x;
  const x=clamp(center+(target-center)*weight-WORLD/(2*zoom),0,WORLD-WORLD/zoom);
  return {x,zoom,floorY:base.floorY};
}
// Tone the scenery once. Characters, impacts and HUD retain their own palette.
const mutedBackdrops=new WeakMap();
function drawFightBackdrop(context,image,camera,viewHeight,stage,portrait=false){
  let muted=mutedBackdrops.get(image);
  if(!muted){
    muted=document.createElement("canvas");
    muted.width=image.naturalWidth||image.width;muted.height=image.naturalHeight||image.height;
    const paint=muted.getContext("2d");
    paint.filter="saturate(0.62) brightness(0.87)";
    paint.drawImage(image,0,0);mutedBackdrops.set(image,muted);
  }
  // Frame the background separately so distant furniture stays in scale with the fighters.
  const viewW=WORLD/camera.zoom,viewH=viewHeight/camera.zoom;
  const top=FLOOR-(camera.floorY+viewHeight-360)/camera.zoom;
  const ground=stage==="beco"?.93:.84;
  if(portrait){
    // Anchor the ground to the feet. Keep the horizon stable as the fighters approach.
    const aspect=muted.width/muted.height;
    const h=Math.max(viewH*.71,(viewW+8)/aspect);
    const w=h*aspect;
    const mid=camera.x+viewW/2;
    const offset=clamp((WORLD/2-mid)*.45,(viewW-w)/2+4,(w-viewW)/2-4);
    context.drawImage(muted,mid-w/2+offset,FLOOR-h*ground,w,h);
    return;
  }
  if(stage==="academia" || stage==="guarulhos" || stage==="beco"){
    // O piso acompanha os lutadores no espaço da arena, inclusive durante o zoom.
    const aspect=muted.width/muted.height;
    const height=Math.max(320,(WORLD+8)/aspect);
    context.drawImage(muted,(WORLD-height*aspect)/2,FLOOR-ground*height,height*aspect,height);
    return;
  }
  const depth=stage==="laje"?1:stage==="bar"?1.03:1.10;
  const aspect=muted.width/muted.height;
  const h=Math.max(viewHeight,WORLD/aspect)*depth*(1+.25*(camera.zoom-1.5))/camera.zoom+8;
  const w=h*aspect;
  const pan=clamp(camera.x/(WORLD-viewW),0,1);
  const x=camera.x-4-(w-viewW-8)*pan;
  const y=clamp(FLOOR-.84*h,top+viewH+4-h,top-4);
  context.drawImage(muted,x,y,w,h);
}
