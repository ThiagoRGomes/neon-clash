/* Registra os recortes enviados a drawImage. Um arquivo pré-carregado pode não aparecer. */
const fs=require("node:fs"),path=require("node:path"),vm=require("node:vm");
const root=path.resolve(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const files=[...read("index.html").matchAll(/<script src="(characters\/[^"]+)"/g)].map(m=>m[1]);
files.push("engine/score.js","engine/physics.js","engine/abilities.js","engine/fight.js","ui/ability-art.js");
const arena=read("ui/arena.js");
const images=new Map();
function spriteImage(src){
  if(!images.has(src)){
    const png=fs.readFileSync(path.join(root,src));
    images.set(src,{src,complete:true,naturalWidth:png.readUInt32BE(16),naturalHeight:png.readUInt32BE(20)});
  }
  return images.get(src);
}
const code=files.map(read).join("\n")+"\n"+arena.slice(arena.indexOf("function motionFrame"),arena.indexOf("function drawFighter"));
const {roster,Fight,drawIllustration,drawAbilityFighter,drawShotArtwork,drawExu,abilitySprite,FLOOR}=vm.runInNewContext(code+
  "\n;({roster,Fight,drawIllustration,drawAbilityFighter,drawShotArtwork,drawExu,abilitySprite,FLOOR})",{spriteImage});
const used=new Map();
const props=new Map();
let tracking=used;
const canvas=new Proxy({
  drawImage(img,x,y,w,h){
    if(!tracking.has(img.src))tracking.set(img.src,new Set());
    tracking.get(img.src).add([x,y,w,h].join(","));
  }
},{get:(obj,k)=>obj[k]??(()=>canvas)});
function show(f){
  if(!drawAbilityFighter(canvas,f))drawIllustration(canvas,f,0);
}
function sample(cfg,strength){
  const game=()=>new Fight(cfg,roster[0],{training:true});
  const base={...game().f[0],strength};
  for(const state of ["idle","fall","down","defeat","win"])show({...base,state});
  for(let i=1;i<=4;i++)show({...base,state:"stun",stun:5,receivedHits:i});
  for(const pad of [{right:true},{down:true},{guard:true},{guard:true,down:true},{dash:true},{up:true},
    {light:true},{heavy:true},{light:true,down:true},{heavy:true,down:true},{light:true,up:true},{heavy:true,up:true}]){
    const g=game(),f=g.f[0];
    f.strength=strength;
    for(let i=0;i<60;i++){
      g.step([i===0||pad.right?pad:{},{}]);
      show(f);
    }
  }
  for(const key of ["special","super"].filter(k=>cfg[k]))for(const air of [0,90,130])for(const gap of [58,168,400]){
    for(let variant=0;variant<(cfg[key].variants?.length??1);variant++){
      const g=game(),[f,other]=g.f;
      other.x=f.x+gap;
      f.strength=strength;
      f.variantIndex=variant;
      f.y=FLOOR-air;
      for(let i=0;i<240;i++){
        g.step([i?{}:{[key]:true},{}]);
        show(f);
        tracking=props;
        if(f.move?.effect==="exu")drawExu(canvas,f,{x:0,zoom:1});
        if(f.move?.effect==="cannon")abilitySprite(canvas,cfg,"prop",0,0,1,1);
        for(const shot of g.shots)drawShotArtwork(canvas,shot,i);
        tracking=used;
        if(!f.move && !g.shots.length)break;
      }
    }
  }
}
for(const cfg of roster){
  sample(cfg,0);
  if(cfg.boostedSprite)sample(cfg,360);
  const folder="assets/lutadores/"+cfg.id+"/";
  const list=fs.readdirSync(path.join(root,folder)).filter(s=>s.endsWith(".png"));
  let total=0,objects=0;
  const counts=list.map(file=>{
    const n=used.get(folder+file)?.size??0;
    total+=n;
    const p=props.get(folder+file)?.size??0;
    objects+=p;
    return file.replace(".png","")+"="+n+(p?"+"+p:"");
  });
  console.log(cfg.name,total,"poses +",objects,"elementos",counts.join(" "));
}
