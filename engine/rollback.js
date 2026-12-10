// Direções horizontais, agachar e defesa permanecem ativos na previsão.
const rollbackKeys=["left","right","down","up","light","heavy","special","super","dash","guard"];
const heldMask=7|(1<<rollbackKeys.indexOf("guard"));
const rollbackWindow=12;
function packPad(pad){
  return rollbackKeys.reduce((mask,key,i)=>mask|(pad[key]?1<<i:0),0);
}
function unpackPad(mask){
  return Object.fromEntries(rollbackKeys.map((key,i)=>[key,Boolean(mask&(1<<i))]));
}
// Configurações e definições de golpes são imutáveis. Cada projétil aponta para
// o lutador da própria cópia. Efeitos visuais ficam fora da simulação.
function copyFight(game){
  const f=game.f.map(player=>({...player}));
  return {...game,f,arcadePoints:game.arcadePoints.slice(),impacts:[],
    shots:game.shots.map(s=>({...s,owner:f[game.f.indexOf(s.owner)]}))};
}
class RollbackFight{
  constructor(game,side){
    this.game=game;this.side=side;this.frame=0;this.received=0;this.confirmed=0;
    this.lastRemote=0;this.history=new Map();this.remote=new Map();
    this.impacts=[];this.result=null;this.corrected=0;this.points=[0,0];
  }
  get canStep(){return this.result===null && this.frame-this.confirmed<rollbackWindow;}
  step(local){
    if(!this.canStep)return false;
    const n=++this.frame;
    this.history.set(n,{local});
    this.simulate(n);this.confirm();return true;
  }
  simulate(n){
    const item=this.history.get(n);
    item.before=copyFight(this.game);
    const previous=this.history.get(n-1)?.used??this.lastRemote;
    item.used=this.remote.get(n)??(previous&heldMask);
    const pads=[unpackPad(item.local),unpackPad(item.used)];
    if(this.side===1)pads.reverse();
    this.game.step(pads);
    item.ko=this.game.f.some(f=>f.hp===0);item.impacts=this.game.impacts;item.result=this.game.result();item.points=this.game.arcadePoints.slice();
  }
  receive(n,mask){
    return this.receiveBatch([{n,mask}]);
  }
  receiveBatch(packets){
    if(this.result!==null)return true;
    let firstMismatch=null;
    for(const {n,mask} of packets){
      if(n!==this.received+1 || n>this.frame+rollbackWindow || !Number.isInteger(mask) || mask<0 || mask>=2**rollbackKeys.length)return false;
      this.received=n;this.remote.set(n,mask);
      const past=this.history.get(n);
      if(firstMismatch===null && past && past.used!==mask)firstMismatch=n;
    }
    if(firstMismatch!==null){
      Object.assign(this.game,this.history.get(firstMismatch).before);
      this.corrected+=this.frame-firstMismatch+1;
      for(let i=firstMismatch;i<=this.frame;i++)this.simulate(i);
    }
    this.confirm();return true;
  }
  confirm(){
    while(this.confirmed<Math.min(this.received,this.frame)){
      const n=++this.confirmed,item=this.history.get(n);
      this.ko=item.ko;this.lastRemote=item.used;this.points=item.points;
      this.impacts.push(...item.impacts);this.result=item.result;
      this.history.delete(n);this.remote.delete(n);
      if(this.result!==null){
        const next=this.history.get(n+1);
        if(next)Object.assign(this.game,next.before);
        this.frame=n;this.history.clear();this.remote.clear();return;
      }
    }
  }
}
