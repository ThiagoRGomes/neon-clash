const {test}=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");

test("Karen percorre seis poses a cada 88% da altura, invertendo o ciclo ao recuar",()=>{
  const read=file=>fs.readFileSync(path.join(__dirname,"..",file));
  const canvas=()=>({getContext:()=>({fillRect(){},createLinearGradient:()=>({addColorStop(){}})})});
  const {cfg,motionFrame}=vm.runInNewContext(
    ["characters/base.js","characters/karen.js","ui/arena.js"].map(read).join("\n")+
    "\n;({cfg:roster.find(c=>c.id==='karen'),motionFrame})",
    {document:{querySelector:canvas,createElement:canvas},ResizeObserver:class {observe(){}},FLOOR:100});
  const motion=cfg.sprite.motion, png=read(motion.walkSrc);
  assert.equal(motion.walkReferenceHeight,466);
  assert.equal(motion.walk.length,6);
  const w=png.readUInt32BE(16)/3,h=png.readUInt32BE(20)/2;
  const f={cfg,state:"walk",y:100};
  for(let step=-6;step<=6;step++){
    const i=(step+6)%6;
    for(const phase of [.01,.99]){
      f.walkDistance=(step+phase)*cfg.height*.88/6;
      assert.deepEqual([...motionFrame(f,motion)],[i%3*w,Math.floor(i/3)*h,w,h]);
    }
  }
});
