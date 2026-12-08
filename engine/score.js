function roundBonus(hp,maxHp,ticksLeft){
  const timeBonus=Math.ceil(Math.max(0,ticksLeft)/60)*50;
  const lifeBonus=Math.round(100*hp/maxHp)*10;
  return timeBonus+lifeBonus+(hp===maxHp?3000:0);
}

function matchPoints(wonRounds, lostRounds){
  const winBonus=wonRounds===2 ? 500 : 0;
  const sweepBonus=wonRounds===2 && lostRounds===0 ? 200 : 0;
  return wonRounds*100+winBonus+sweepBonus;
}
