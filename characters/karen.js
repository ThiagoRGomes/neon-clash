const karenSprite=streetSprite("karen",{
  stand:[2,2,200,294],
  punch:[304,2,257,290],
  kick:[606,2,224,296],
  crouch:[908,2,198,221],
  fall:[2,313,296,218],
  down:[304,313,298,78],
  win:[606,313,211,307]
},[[2,2,208,252],[381,2,201,310],[760,2,240,363],[2,369,375,253],[381,369,252,236],[760,369,301,236]]);
// Calibra a figura pelo agachamento base; a mão erguida pode passar da cabeça.
karenSprite.upperSheet.referenceHeight =
  karenSprite.upperSheet.frames[0].rect[3] * karenSprite.stand[3] / karenSprite.crouch[3];
Object.assign(karenSprite.motion,{
  src:"assets/lutadores/karen/04-pulo.png",
  jump:[[0,0,256,211],[0,0,256,211],[256,0,256,247]],
  walkSrc:"assets/lutadores/karen/02-caminhada.png",walkReferenceHeight:466,stepLength:.88/6,
  walk:[[0,0,448,480],[448,0,448,480],[896,0,448,480],
        [0,480,448,480],[448,480,448,480],[896,480,448,480]]
});
karenSprite.techniques.crouchScaledPose="lowKick";
karenSprite.guardSheet={src:"assets/lutadores/karen/07-defesa.png",referenceHeight:1200,
  crouchReferenceHeight:1120,block:[19,10,635,1180],crouchBlock:[651,200,578,832]};
karenSprite.hideAirShadow=true;
// Ponta do POD em pixels locais de cada recorte, antes do espelhamento.
karenSprite.roll={src:"assets/lutadores/karen/02b-giro.png",reference:505,scaleX:1,
  frames:[
    {until:3, rect:[64,6,347,494],height:494,offset:-8,pod:[240,164]},
    {until:7, rect:[594,2,336,507],height:507,offset:0,pod:[49,241]},
    {until:10,rect:[1138,5,242,491],height:491,offset:-12,pod:[166,178]},
    {until:14,rect:[70,514,349,502],height:502,offset:-7,pod:[338,208]},
    {until:18,rect:[572,512,373,502],height:502,offset:12,pod:[328,165]},
    {until:21,rect:[1065,513,427,502],height:502,offset:-5,pod:[194,140]}
  ]};
// A primeira célula preserva a pose original. As três têm a mesma linha de chão.
karenSprite.hurt={src:"assets/lutadores/karen/08-dor.png",frames:3,referenceHeight:karenSprite.stand[3]};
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
