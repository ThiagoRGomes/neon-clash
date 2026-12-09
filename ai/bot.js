class Bot {
  constructor(level,delay=[24,14,8][level]){this.delay=delay; this.wait=0; this.pad={};}
  read(f,t){
    if(this.wait-->0) return {left:this.pad.left,right:this.pad.right,down:this.pad.down,guard:this.pad.guard};
    this.wait=this.delay; const dx=t.x-f.x, dist=Math.abs(dx), r=Math.random();
    const retreat=dist<110 && (t.move? r<.78:r<.19);
    const dir=retreat?-Math.sign(dx):dist>48?Math.sign(dx):0;
    this.pad={left:dir<0,right:dir>0,down:retreat&&r<.22,guard:retreat&&!!t.move};
    if(!retreat){
      if(f.cfg.super && f.energy===100 && dist<105) this.pad.super=true;
      else if(f.y<FLOOR && dist<112) this.pad[dist<55 && r<.6?"light":"heavy"]=true;
      else if(dist<55 && f.y===FLOOR && (t.y<FLOOR || r<.18)){this.pad.down=true;this.pad.light=true;}
      else if(dist<72 && r<.30){this.pad.down=true;this.pad.heavy=true;}
      else if(f.cfg.special && !f.cd && (dist<100||f.cfg.special.projectile) && r<.45) this.pad.special=true;
      else if(dist<89) this.pad[r<.53?"light":"heavy"]=true;
      else if(dist>160 && r>.82) this.pad.dash=true;
      else if(r<.09) this.pad.up=true;
    }
    return this.pad;
  }
}
