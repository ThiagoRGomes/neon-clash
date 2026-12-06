function runLoop(update,draw){
  let previous=performance.now(), debt=0;
  function frame(now){
    debt+=Math.min(100,now-previous); previous=now;
    while(debt>=1000/60){ update(); debt-=1000/60; }
    draw(); requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
