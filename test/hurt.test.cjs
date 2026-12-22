const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");

test("Karen alterna as três poses de dor a cada acerto, na escala da base",()=>{
  const read=file=>fs.readFileSync(path.join(__dirname,"..",file));
  const draws=[];
  const ctx={
    fillRect(){},createLinearGradient:()=>({addColorStop(){}}),
    save(){},restore(){},translate(){},
    scale(x,y){assert.equal(Math.abs(x),y);},
    drawImage(img,x,y,w,h){draws.push([img.src,x,y,w,h]);}
  };
  const canvas=()=>({getContext:()=>ctx});
  const {cfg,draw,sheets}=vm.runInNewContext(
    ["characters/base.js","characters/karen.js","ui/arena.js"].map(read).join("\n")+
    "\n;({cfg:roster.find(c=>c.id==='karen'),draw:drawIllustration,sheets})",
    {document:{querySelector:canvas,createElement:canvas},ResizeObserver:class {observe(){}}});
  const {hurt,stand}=cfg.sprite;
  const png=read(hurt.src);
  sheets.set(hurt.src,{src:hurt.src,complete:true,
    naturalWidth:png.readUInt32BE(16),naturalHeight:png.readUInt32BE(20)});
  assert.equal(hurt.referenceHeight,stand[3]);
  for(const receivedHits of [1,2,3,4]){
    draw(ctx,{cfg,state:"stun",stun:5,flash:0,face:1,x:20,y:90,receivedHits},0);
  }
  assert.deepEqual(draws,[0,1,2,0].map(i=>[hurt.src,i*300,0,300,293]));
});
