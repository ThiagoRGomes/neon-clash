const lyaCastSrc="assets/lutadores/lya/invocacao.png";
function lyaPose(rect,pivot,reference=436){
  return {src:lyaCastSrc,rect,pivot,height:rect[3]/reference};
}
const lyaThrow=lyaPose([492,7,384,438],.44);
const lyaAirThrow=lyaPose([517,451,355,400],.34,461);
// Recortes básicos em escala comum de 480 px. A esquiva usa os mesmos quadros em ordem inversa no recuo.
character({id:"lya", name:"Lya", type:"Equilibrada", homeStage:"beco", heightCm:160, speed:3.3,
  color:"#69e2d5", shade:"#24505c", quote:"No meu ritmo.",
  specialName:"Leque de Tarô",superName:"Tridente de Exu",cooldown:140,
  special:{effect:"tarot",startup:12,active:5,recovery:18,projectile:6,size:[18,20],count:3,
    damage:5,push:3,stagger:9,hitstop:3},
  super:{effect:"exu",startup:26,active:7,recovery:22,projectile:11,size:[34,34],count:1,
    damage:29,push:6,knockdown:true,launch:8,hitstop:8},
  sprite:{
    abilitySheet:{src:lyaCastSrc,propSrc:"assets/lutadores/lya/exu.png",
      power:lyaThrow.rect,powerHeight:lyaThrow.height,pivot:lyaThrow.pivot,outlet:[.99,.20],
      airPower:{...lyaAirThrow,outlet:[.99,.49]},
      poses:{
        tarotPrep:lyaPose([74,6,333,439],.49),tarotRelease:lyaThrow,
        exuPrep:lyaPose([952,9,339,436],.49),exuRelease:lyaPose([1352,7,376,438],.55),
        air_tarotPrep:lyaPose([98,449,230,408],.54,461),air_tarotRelease:lyaAirThrow,
        air_exuPrep:lyaPose([976,449,233,400],.54,461),air_exuRelease:lyaPose([1359,453,357,403],.55,461)
      }},
    src:"assets/lutadores/lya/base.png",
    stand:[0,0,350,480],
    crouch:[354,0,306,335],
    punch:[0,0,350,480],
    guardSheet:{src:"assets/lutadores/lya/base.png",referenceHeight:480,block:[664,0,342,487],crouchBlock:[1010,0,252,301]},
    motion:{src:"assets/lutadores/lya/movimento.png",referenceHeight:480,stepLength:0.147,walk:[[0,0,330,483],[334,0,244,483],[582,0,344,486],[930,0,392,486],[1326,0,268,485],[1598,0,322,487]],jump:[[1924,0,330,475],[2258,0,200,318],[2462,0,330,360]]},
    roll:{src:"assets/lutadores/lya/esquiva.png",reference:480,scaleX:1,frames:[{rect:[0,0,284,367],height:367,offset:0,lift:0,until:3},
      {rect:[288,0,336,378],height:378,offset:0,lift:10,until:5},
      {rect:[628,0,246,336],height:336,offset:0,lift:65,until:11},
      {rect:[878,0,366,373],height:373,offset:0,lift:40,until:16},
      {rect:[1248,0,396,354],height:354,offset:0,lift:0,until:18},
      {rect:[1648,0,260,398],height:398,offset:0,lift:0,until:21}]},
    strikes:{src:"assets/lutadores/lya/ataques.png",referenceHeight:480,naturalWidth:true,anchors:{punch:0.4318,kick:0.2738,lowKick:0.3089,airPunch:0.3285,flyingKick:0.2994},punch:[0,0,372,481],kick:[376,0,405,479],lowKick:[785,0,472,292],airPunch:[1261,0,324,360],flyingKick:[1589,0,450,349]},
    upperSheet:{src:"assets/lutadores/lya/uppercut.png",referenceHeight:480,frames:[{rect:[0,0,322,394],foot:254,fist:[262,209]},
      {rect:[326,0,333,458],foot:268,fist:[240,96]},
      {rect:[663,0,331,524],foot:267,fist:[212,19]}]},
    hurt:{src:"assets/lutadores/lya/dor.png",referenceHeight:480,frames:3},
    reactions:{src:"assets/lutadores/lya/resultado.png",referenceHeight:480,fall:[0,0,516,355],down:[520,0,530,186],defeat:[1054,0,530,160],win:[1588,0,506,513]}
  }
});
