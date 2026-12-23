const fs=require("node:fs");
const path=require("node:path");
const vm=require("node:vm");
const root=path.join(__dirname,"..");
const read=file=>fs.readFileSync(path.join(root,file),"utf8");
const scripts=[...read("index.html").matchAll(/<script src="(characters\/[^"]+)"/g)];
const roster=vm.runInNewContext(scripts.map(m=>read(m[1])).join("\n")+"\n;roster");
if(!roster.length)throw Error("Elenco vazio");

const lines=[
  "# Inventário de sprites",
  "",
  "Gerado por `node scripts/inventario-sprites.cjs`. Use `node scripts/inventario-sprites.cjs --check` para conferir a atualização. Consulte o [guia de arte](GUIA_DE_SPRITES.md) para as variações de poder e especial.",
  "",
  "Os números contam recortes distintos configurados por ação e forma. Espelhamento, repetição, efeitos e tempo em tela não acrescentam desenhos. A conferência visual em jogo continua necessária.",
  "",
  "Meta de 34 poses básicas por forma. O dash pode reutilizar os seis quadros no recuo. Só poderes e especiais variam em quantidade.",
  "",
  "| Forma | Base | Agachar | Andar | Pular | Dash próprio | Defesa em pé / baixa | Soco / chute / rasteira | Uppercut | Soco aéreo / voadora | Dor | Queda / chão / derrota / vitória |",
  "|---|---|---|---|---|---|---|---|---|---|---|---|",
  "| **Padrão** | 1 | 1 | 6 | 3 | 6 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |"
];
const pending=[],abilities=[];
const count=frames=>new Set(frames.filter(Boolean).map(r=>JSON.stringify(r))).size;
for(const c of roster){
  abilities.push(`| ${c.name} | ${c.specialName??"A definir"} | ${c.superName??"A definir"} |`);
  if(!c.sprite)pending.push("- **"+c.name+"** — sem sprites configurados.");
  for(const a of [c.sprite,c.boostedSprite].filter(Boolean)){
    const name=c.name+(a===c.boostedSprite?" transformado":"");
    const missing=[];
    // Espelha a prioridade de drawIllustration em ui/arena.js.
    function poses(src,frames,label){
      if(!src || !fs.existsSync(path.join(root,src)) || !frames?.length || frames.some(r=>!Array.isArray(r)||r.length!==4||!r.every(Number.isFinite))){
        missing.push(label);
        return 0;
      }
      return count(frames);
    }
    function attacks(...keys){
      return keys.map(key=>{
        const sheet=[key==="airPunch"&&a.airSheet,a.guardSheet,a.techniques,a.strikes].find(s=>s?.[key]);
        return poses(sheet?.src,[sheet?.[key]],key);
      }).join(" / ");
    }
    const m=a.motion,r=a.reactions;
    const hurt=a.hurtPose?poses(a.src,[a.hurtPose],"dor"):
      a.hurt?.src && fs.existsSync(path.join(root,a.hurt.src))?a.hurt.frames:0;
    const dash=a.roll?poses(a.roll.src,a.roll.frames.map(f=>f.rect).filter(Boolean),"dash"):0;
    const walk=poses(m?.walkSrc||m?.src,m?.walk,"caminhada");
    const jump=poses(m?.src,m?.jump,"pulo");
    const upper=poses(a.upperSheet?.src,a.upperSheet?.frames.map(f=>f.rect),"uppercut");
    const cells=[`[${name}](assets/lutadores/${c.id}/)`,poses(a.src,[a.stand],"base"),
      poses(a.crouchSrc||a.src,[a.crouch],"agachar"),walk,jump,dash,attacks("block","crouchBlock"),
      (a.strikes?.punch?attacks("punch"):poses(a.src,[a.punch],"soco"))+" / "+attacks("kick","lowKick"),upper,attacks("airPunch","flyingKick"),hurt,
      ["fall","down","defeat","win"].map(k=>poses(r?.src,[r?.[k]],k)).join(" / ")];
    lines.push("| "+cells.join(" | ")+" |");
    if((c.special || c.super) && !a.abilitySheet)missing.push("sem folha de habilidades");
    for(const [action,n,target] of [["dash",dash,6],["dor",hurt,3],["pulo",jump,3],["caminhada",walk,6],["uppercut",upper,3]]){
      if(n!==target)missing.push(action+" "+n+"/"+target);
    }
    if(m?.jump?.length!==3)missing.push("revisar índices de subida, ápice e descida");
    if(r && count([r.down,r.defeat])===1)missing.push("chão e derrota iguais");
    if(missing.length)pending.push("- **"+name+"** — "+missing.join(", ")+".");
  }
}
lines.push("","O dash conta apenas recortes exclusivos da rolagem. Zero indica uso da pose comum. A coluna de dor segue a prioridade de `hurtPose` sobre `hurt.frames`. Cada estado de resultado tem sua própria coluna dentro do grupo, mesmo quando dois deles usam o mesmo desenho.",
  "","## Pontos para revisar", "",...pending,"","## Habilidades a conferir em jogo","","| Lutador | Poder | Especial |","|---|---|---|",...abilities,"");
const content=lines.join("\n"),file="INVENTARIO_DE_SPRITES.md";
if(process.argv.includes("--check")){
  if(read(file).replace(/\r\n/g,"\n")!==content)throw Error("Inventário desatualizado. Execute node scripts/inventario-sprites.cjs");
}else fs.writeFileSync(path.join(root,file),content);
console.log(roster.length+" lutadores. Formas com pontos para revisar: "+pending.length);
