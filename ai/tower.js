class Tower {
  constructor(player){
    this.player=player;
    this.results=[];
    this.opponents=roster.filter(cfg=>cfg!==player);
    for(let i=this.opponents.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1));
      [this.opponents[i],this.opponents[j]]=[this.opponents[j],this.opponents[i]];
    }
    this.floor=0;
  }
  get stage(){return this.opponent.homeStage??"liberdade";}
  recordWin(wins,arcadePoints=0){
    if(this.floor!==this.results.length || wins[0]!==2)return;
    this.results.push({opponent:this.opponent,rounds:wins.join(" × "),points:arcadePoints+matchPoints(...wins)});
  }
  get score(){return this.results.reduce((total,row)=>total+row.points,0);}
  get opponent(){return this.opponents[this.floor];}
  get last(){return this.floor===this.opponents.length-1;}
  get label(){return "TORRE · ANDAR "+(this.floor+1)+"/"+this.opponents.length;}
  createBot(){return new Bot(0,Math.max(5,26-Math.round(this.floor*20/Math.max(1,this.opponents.length-1))));}
}
