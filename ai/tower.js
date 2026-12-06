class Tower {
  constructor(player){
    this.opponents=roster.filter(cfg=>cfg!==player);
    for(let i=this.opponents.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [this.opponents[i],this.opponents[j]]=[this.opponents[j],this.opponents[i]];
    }
    const pool=stages.map(s=>s.id);
    this.arenas=this.opponents.map(()=>{
      if(!pool.length)pool.push(...stages.map(s=>s.id));
      return pool.splice(Math.floor(Math.random()*pool.length),1)[0];
    });
    this.floor=0;
  }
  get stage(){return this.arenas[this.floor];}
  get opponent(){return this.opponents[this.floor];}
  get last(){return this.floor===this.opponents.length-1;}
  get label(){return "TORRE · ANDAR "+(this.floor+1)+"/"+this.opponents.length;}
  createBot(){return new Bot(0,Math.max(5,26-this.floor*4));}
}
