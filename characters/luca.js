const baseLuca=[2,2,193,476];
const folhaLuca="assets/lutadores/luca/base-caminhada.png";
const posesLuca="assets/lutadores/luca/pulo-agachado-defesa.png";
const ataquesLuca="assets/lutadores/luca/ataques.png";
const arremessoLuca="assets/lutadores/luca/arremesso.png";
const chamadoLuca="assets/lutadores/luca/chamado.png";
// Mesma escala para preparação e soltura. O pivô acompanha o centro do corpo.
function poseLuca(src,rect,referencia,pivot){
  return {src,rect,height:rect[3]/referencia,pivot};
}
const soltarPato=poseLuca(arremessoLuca,[710,9,447,631],630,.33);
const soltarPatoAr=poseLuca(arremessoLuca,[691,667,401,542],630,.34);
character({id:"luca", name:"Luca", type:"Ágil", homeStage:"guarulhos", heightCm:165, width:26, hp:96, speed:3.64, airSpeed:4, jump:12.8,
  power:.94, recoveryOffset:-2, cooldown:110, color:"#ffdc55", shade:"#b47423",
  sprite:{
    src:folhaLuca, stand:baseLuca, punch:baseLuca, crouch:[2,487,246,347], crouchSrc:posesLuca,
    roll:{src:"assets/lutadores/luca/pulinho.png",reference:505,scaleX:1,
      lift:[0,0,0,0,10,24,39,52,62,68,70,64,53,37,18,0,0,0,0,0,0],
      frames:[
        {until:3,rect:[162,100,234,401],height:401,offset:8},
        {until:6,rect:[650,17,209,488],height:488,offset:4},
        {until:11,rect:[1150,3,211,495],height:495,offset:2},
        {until:15,rect:[172,515,213,499],height:499,offset:9},
        {until:18,rect:[614,582,252,427],height:427,offset:5},
        {until:21,rect:[1102,532,255,484],height:484,offset:0}
      ]},
    hurt:{src:"assets/lutadores/luca/dor.png",frames:3,referenceHeight:baseLuca[3]},
    reactions:{src:"assets/lutadores/luca/queda-e-resultado.png",referenceHeight:baseLuca[3],
      fall:[4,4,437,261],down:[504,4,448,193],defeat:[4,509,476,126],win:[504,509,305,493]},
    strikes:{src:ataquesLuca,referenceHeight:423,naturalWidth:true,
      punch:[94,12,281,423],kick:[474,15,361,418],lowKick:[878,143,424,278],
      airPunch:[1418,19,291,321],flyingKick:[1328,461,420,299]},
    upperSheet:{src:ataquesLuca,referenceHeight:315*476/347,frames:[
      {rect:[85,560,231,315],foot:184,fist:[202,121]},
      {rect:[497,495,261,380],foot:198,fist:[236,61]},
      {rect:[956,447,255,432],foot:205,fist:[202,12]}
    ]},
    abilitySheet:{src:arremessoLuca,power:soltarPato.rect,powerHeight:soltarPato.height,
      pivot:soltarPato.pivot,outlet:[.98,.17],airPower:{...soltarPatoAr,outlet:[.97,.47]},
      poses:{
        duckPrep:poseLuca(arremessoLuca,[181,9,303,630],630,.47),duckRelease:soltarPato,
        air_duckPrep:poseLuca(arremessoLuca,[180,663,281,537],630,.48),air_duckRelease:soltarPatoAr,
        duckDropPrep:poseLuca(chamadoLuca,[150,84,254,654],654,.5),
        duckDropRelease:poseLuca(chamadoLuca,[648,11,260,724],654,.5),
        air_duckDropPrep:poseLuca(chamadoLuca,[163,821,258,571],654,.5),
        air_duckDropRelease:poseLuca(chamadoLuca,[654,749,257,627],654,.5)
      }},
    guardSheet:{src:posesLuca, referenceHeight:baseLuca[3], block:[342,487,274,462], crouchBlock:[682,487,246,326]},
    duckSprite:{src:"assets/lutadores/luca/patinho.png", rect:[0,0,320,284]},
    motion:{src:posesLuca, walkSrc:folhaLuca, referenceHeight:baseLuca[3], stepLength:.17,
      walk:[[402,2,255,473],[802,2,201,474],[2,542,186,473],[402,542,305,469],[802,542,188,473]],
      jump:[[2,2,223,454],[342,2,193,348],[682,2,282,454]]}
  },
  specialName:"Pato de Borracha", superName:"Olha pro Céu!", quote:"Olha o pato!",
  special:{effect:"duck",startup:8,active:5,recovery:16,projectile:6.5,size:[23,21],count:1,damage:10,push:3},
  super:{effect:"duckDrop",startup:15,active:30,recovery:16,damage:29,push:5,knockdown:true}
});
