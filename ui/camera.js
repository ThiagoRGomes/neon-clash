function fightCamera(a,b){
  const spread=clamp((Math.abs(a.x-b.x)-430)/(MAX_FIGHTER_GAP-430),0,1);
  const zoom=1.70-.20*spread*spread*(3-2*spread);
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
function drawFightBackdrop(context,image){
  let muted=mutedBackdrops.get(image);
  if(!muted){
    muted=document.createElement("canvas");
    muted.width=image.naturalWidth||image.width;muted.height=image.naturalHeight||image.height;
    const paint=muted.getContext("2d");
    paint.filter="saturate(0.62) brightness(0.87)";
    paint.drawImage(image,0,0);mutedBackdrops.set(image,muted);
  }
  context.drawImage(muted,-4,-4,WORLD+8,368);
}
