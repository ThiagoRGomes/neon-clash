const karenSprite=streetSprite("karen",[[2,2,200,294],[319,2,257,290],[636,2,224,296],[953,2,198,221],[2,313,214,296],[319,313,226,294],[636,313,189,296],[953,313,194,279],[2,624,222,292],[319,624,252,244],[636,624,214,293],[953,624,296,218],[2,935,298,78],[319,935,211,307],[636,935,224,294],[953,935,313,299]],[[2,2,208,252],[381,2,201,310],[760,2,240,363],[2,369,375,253],[381,369,252,236],[760,369,301,236]]);
// Calibra a figura pelo agachamento base; a mão erguida pode passar da cabeça.
karenSprite.upperSheet.referenceHeight =
  karenSprite.upperSheet.frames[0].rect[3] * karenSprite.stand[3] / karenSprite.crouch[3];
Object.assign(karenSprite.motion,{
  src:"assets/lutadores/karen/04-pulo.png",
  jump:[[0,0,256,211],[0,0,256,211],[256,0,256,247]],
  walkSrc:"assets/lutadores/karen/02-caminhada.png",walkReferenceHeight:294,
  walk:[[0,2,260,294],[260,2,260,294],[520,2,260,294],[780,2,260,294]]
});
karenSprite.techniques.crouchScaledPose="lowKick";
karenSprite.guardSheet={src:"assets/lutadores/karen/07-defesa.png",referenceHeight:1200,
  crouchReferenceHeight:1120,block:[19,10,635,1180],crouchBlock:[651,200,578,832]};
karenSprite.hideAirShadow=true;
character({id:"karen", name:"Karen", type:"Controle de espaço", homeStage:"bar", heightCm:187, width:29, hp:99, speed:3.3, airSpeed:3.6, jump:12.5,
  power:.98, cooldown:155, color:"#d391cf", shade:"#743755",
  sprite:karenSprite,
  castFrames:[[2,2,332,500],[375,2,330,503],[748,2,369,492]],
  airCastSheet:{src:"assets/lutadores/karen/06-pod-aereo.png",referenceHeight:294,
    podCloud:[[0,0,256,218],[256,0,256,218],[512,0,256,218]],
    podWaves:[[0,256,256,218],[256,256,256,218],[512,256,256,218]]},
  specialName:"Neblina", superName:"Maré de Fumaça", quote:"Pede mais uma!",
  special:{effect:"podCloud",startup:13,active:5,recovery:19,projectile:2.8,size:[62,48],count:1,damage:13,push:4},
  super:{effect:"podWaves",startup:27,active:72,recovery:18,interval:24,reach:440,damage:9,push:2}
});
