// Instrumenta somente a cópia do motor carregada pelo simulador.
function createTelemetry(nivel) {
  const rows=new Map(), swings=new WeakMap();
  function inject(source, marker, hook) {
    if(source.split(marker).length!==2)throw Error("Ponto de medição mudou: "+marker);
    return source.replace(marker,hook+"\n"+marker);
  }
  function instrument(source) {
    source=inject(source,"f.rushEnd=null;f.landedHit=false;", "audit.start(f,enemy);");
    source=inject(source,"shots.push({owner:f,x,y,w,h,age:0", "audit.projectile(f);");
    return inject(source,"t.hp=Math.max(0,t.hp-damage);","audit.contact(f,t,m,blocked,damage);");
  }
  function start(f,t) {
    const key=[f.cfg.id,t.cfg.id,f.state].join("/");
    if(!rows.has(key))rows.set(key,{nivel,lutador:f.cfg.id,rival:t.cfg.id,golpe:f.state,
      usos:0,usos_com_contato:0,usos_com_acerto_limpo:0,acertos_limpos:0,bloqueios:0,
      dano_limpo:0,dano_na_defesa:0,interrupcoes:0,interrupcoes_startup:0,
      projeteis_emitidos:0,usos_aereos:0,soma_distancia_inicial:0});
    const row=rows.get(key);
    row.usos++;row.usos_aereos+=Number(f.airCast||f.y<302);row.soma_distancia_inicial+=Math.abs(f.x-t.x);
    if(!swings.has(f))swings.set(f,new Map());
    swings.get(f).set(f.swingId,{row,contact:false,clean:false});
  }
  function projectile(f){swings.get(f).get(f.swingId).row.projeteis_emitidos++;}
  function contact(f,t,m,blocked,damage){
    const swing=swings.get(f).get(m.swingId??f.swingId),row=swing.row;
    if(!swing.contact){row.usos_com_contato++;swing.contact=true;}
    if(!blocked && !swing.clean){row.usos_com_acerto_limpo++;swing.clean=true;}
    row[blocked?"bloqueios":"acertos_limpos"]++;
    row[blocked?"dano_na_defesa":"dano_limpo"]+=Math.min(t.hp,damage);
    if(t.move){
      const target=swings.get(t).get(t.swingId).row;
      target.interrupcoes++;
      if(t.frame<=t.move.startup)target.interrupcoes_startup++;
    }
  }
  return {instrument,start,contact,projectile,rows};
}
module.exports={createTelemetry};
