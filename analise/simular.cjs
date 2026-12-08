const detailed = process.argv.includes("--golpes");
const {createTelemetry} = require("./telemetria.cjs");
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const {Worker, isMainThread, parentPort, workerData} = require("node:worker_threads");

const root = path.join(__dirname, "..");
const gamesPerSide = 100;
const levels = ["Fácil", "Normal", "Difícil"];
const scenario=process.argv.find(arg=>arg.startsWith("--cenario="))?.split("=")[1]??"base";
const normalized = ["iguais-sem-inv", "iguais-fralda-menor", "iguais-fralda-dano10", "iguais-por-impacto"];
assert(["base","atributos","distancia","todos-invulneraveis","sem-invulnerabilidade",...normalized].includes(scenario));

function seededMath(seed) {
  const math = Object.create(Math);
  math.random = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let n = Math.imul(seed ^ (seed >>> 15), seed | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
  return math;
}

function run(level, detailed, scenario) {
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1])
    .filter(f => f.startsWith("characters/") || ["engine/score.js","engine/physics.js", "engine/abilities.js", "engine/fight.js", "ai/bot.js"].includes(f));
  // Conta o primeiro frame aceito de cada habilidade, inclusive se houver interrupção no mesmo passo.
  let source = files.map(f => fs.readFileSync(path.join(root,f),"utf8")).join("\n") + `
    const originalAdvance = advanceAbility;
    advanceAbility = function(f, shots) {
      if (f.frame === 1) count(f);
      return originalAdvance(f, shots);
    };
    return {Fight, Bot, roster};`;
  if(scenario==="distancia"){
    const gate="f.energy===100 && dist<105";
    assert(source.includes(gate));
    source=source.replace(gate,'f.energy===100 && (["felipe","joao"].includes(f.cfg.id)?(dist>=110 && dist<200):dist<105)');
  }
  if (scenario === "todos-invulneraveis" || scenario === "sem-invulnerabilidade" || normalized.includes(scenario)) {
    const current = 'return prone(f) || (f.move?.effect==="rush" && active(f));';
    assert.equal(source.split(current).length, 2, "Regra de invulnerabilidade mudou");
    const replacement = scenario === "todos-invulneraveis"
      ? 'return prone(f) || (f.state==="super" && !!f.move);'
      : 'return prone(f);';
    source = source.replace(current, replacement);
  }
  if (scenario === "iguais-fralda-menor") {
    assert(source.includes("diaper:[25,30]"));
    source = source.replace("diaper:[25,30]", "diaper:[23,23]");
  }
  if (scenario === "iguais-por-impacto") {
    const formula = "m.damage*f.cfg.power*(blocked?.16:1)";
    assert(source.includes(formula));
    source = source.replace(formula, "10*(blocked?.16:1)");
  }
  const math = seededMath(1);
  let row;
  const audit=createTelemetry(levels[level]);
  const {Fight, Bot, roster} = new Function("Math", "audit", "count", detailed?audit.instrument(source):source)(math, audit, f => {
    const side = f.cfg.id === row.p1 ? "1" : "2";
    row[(f.state === "super" ? "especiais" : "poderes") + side]++;
  });
  if(scenario==="atributos" || normalized.includes(scenario))for(const cfg of roster){cfg.hp=100;cfg.power=1;}
  if (scenario === "iguais-fralda-dano10") roster.find(cfg=>cfg.id==="bruno").special.damage=10;
  const rows = [];
  for (let i=0; i<roster.length; i++) for (let j=i+1; j<roster.length; j++) for (const reverse of [0,1]) {
    const [left,right] = reverse ? [roster[j],roster[i]] : [roster[i],roster[j]];
    row = {nivel:levels[level],p1:left.id,p2:right.id,vitorias1:0,vitorias2:0,rounds1:0,rounds2:0,empates:0,tempo:0,poderes1:0,poderes2:0,especiais1:0,especiais2:0};
    for (let match=0;match<gamesPerSide;match++) {
      math.random = seededMath(20261206 + ((((level*roster.length+i)*roster.length+j)*2+reverse)*gamesPerSide+match)).random;
      const score = [0,0];
      while (Math.max(...score)<2) {
        const fight = new Fight(left,right), bots=[new Bot(level),new Bot(level)];
        let frames=0;
        while (fight.winner===null) {
          const [a,b]=fight.f;
          fight.step([bots[0].read(a,b),bots[1].read(b,a)]);
          if (++frames>40000) throw Error("Round sem resolução");
        }
        if(fight.time<=0) row.tempo++;
        if(fight.winner===-1) row.empates++;
        else {score[fight.winner]++;row["rounds"+(fight.winner+1)]++;}
      }
      row[score[0]===2?"vitorias1":"vitorias2"]++;
    }
    assert.equal(row.vitorias1+row.vitorias2,gamesPerSide);
    rows.push(row);
  }
  return {rows, golpes:[...audit.rows.values()]};
}

if (!isMainThread) parentPort.postMessage(run(workerData.level,workerData.detailed,workerData.scenario));
else Promise.all(levels.map((_,i)=>new Promise((resolve,reject)=>{
  const worker = new Worker(__filename,{workerData:{level:i,detailed,scenario}});
  worker.once("message",resolve);
  worker.once("error",reject);
}))).then(groups=>{
  const rows=groups.flatMap(g=>g.rows);
  const csv=[Object.keys(rows[0]),...rows.map(Object.values)].map(r=>r.join(";")).join("\n");
  const outDir=path.resolve(__dirname,process.argv.find(arg=>arg.startsWith("--saida="))?.slice(8) || ".");
  fs.mkdirSync(outDir,{recursive:true});
  const file=path.join(outDir,scenario==="base"?"confrontos.csv":"confrontos-"+scenario+".csv");
  if(detailed){
    if (fs.existsSync(file)) assert.equal(csv.trim(),fs.readFileSync(file,"utf8").replace(/\r/g,"").trim());
    else fs.writeFileSync(file,csv+"\n");
    const golpes=groups.flatMap(g=>g.golpes);
    const data=[Object.keys(golpes[0]),...golpes.map(Object.values)];
    fs.writeFileSync(path.join(outDir,scenario==="base"?"golpes.csv":"golpes-"+scenario+".csv"),data.map(r=>r.join(";")).join("\n")+"\n");
  }else fs.writeFileSync(file,csv+"\n");
  console.log(rows.length*gamesPerSide+" partidas concluídas");
}).catch(err=>{console.error(err);process.exitCode=1;});

