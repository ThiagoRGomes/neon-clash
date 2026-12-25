character({ id:"andre", name:"André", type:"Corpo a corpo", color:"#e6bd80", shade:"#805e43",
  homeStage:"uemg", heightCm:170, width:39, hp:105, speed:3.02, jump:12.5, airSpeed:3.25, power:1.02, recoveryOffset:1,
  sprite:{
    // A mão tatuada mantém o chapéu no lugar durante todo o giro.
    roll:{src:"assets/lutadores/andre/02b-cambalhota.png",reference:640,scaleX:1,frames:[
      {until:3,rect:[52,129,409,349],height:349,offset:27},
      {until:6,rect:[492,137,460,336],height:336,offset:18},
      {until:10,rect:[1099,92,383,390],height:390,offset:4},
      {until:14,rect:[34,612,451,365],height:365,offset:-10},
      {until:17,rect:[571,593,442,393],height:393,offset:10},
      {until:21,rect:[1083,534,363,459],height:459,offset:7}
    ]},
    abilitySheet:{src:"assets/lutadores/andre/09-habilidades.png",
      poses:{
        air_protest:{"src":"assets/lutadores/andre/12-poderes-aereos-e-protesto.png","rect":[650,794,317,312],"height":0.825,"pivot":0.26},
        air_protestPrep:{"src":"assets/lutadores/andre/12-poderes-aereos-e-protesto.png","rect":[326,794,181,302],"height":0.799,"pivot":0.49},
        air_scales2:{"src":"assets/lutadores/andre/12-poderes-aereos-e-protesto.png","rect":[650,398,286,376],"height":0.995,"pivot":0.35},
        air_scales1:{"src":"assets/lutadores/andre/12-poderes-aereos-e-protesto.png","rect":[326,398,316,323],"height":0.854,"pivot":0.31},
        air_scales0:{"src":"assets/lutadores/andre/12-poderes-aereos-e-protesto.png","rect":[2,398,185,326],"height":0.862,"pivot":0.45},
        air_lawBook2:{"src":"assets/lutadores/andre/12-poderes-aereos-e-protesto.png","rect":[650,2,265,296],"height":0.783,"pivot":0.32},
        air_lawBook1:{"src":"assets/lutadores/andre/12-poderes-aereos-e-protesto.png","rect":[326,2,157,392],"height":1.037,"pivot":0.51},
        air_lawBook0:{"src":"assets/lutadores/andre/12-poderes-aereos-e-protesto.png","rect":[2,2,169,316],"height":0.836,"pivot":0.47},
        lawBook0:{"src":"assets/lutadores/andre/11-livro-balanca.png","rect":[2,2,282,440],"height":1,"pivot":0.42},
        lawBook1:{"src":"assets/lutadores/andre/11-livro-balanca.png","rect":[288,2,302,492],"height":1.118,"pivot":0.42},
        lawBook2:{"src":"assets/lutadores/andre/11-livro-balanca.png","rect":[594,2,347,343],"height":0.78,"pivot":0.34},
        scales0:{"src":"assets/lutadores/andre/11-livro-balanca.png","rect":[945,2,299,451],"height":1.025,"pivot":0.44},
        scales1:{"src":"assets/lutadores/andre/11-livro-balanca.png","rect":[1248,2,406,449],"height":1.02,"pivot":0.34},
        scales2:{"src":"assets/lutadores/andre/11-livro-balanca.png","rect":[1658,2,378,489],"height":1.111,"pivot":0.35},
        protest:{"src":"assets/lutadores/andre/12-poderes-aereos-e-protesto.png","rect":[2,794,320,378],"height":1.0,"pivot":0.32},
        energyDrink:{"rect":[2,2,348,592],"height":1,"pivot":0.48}
      }},
    src:"assets/lutadores/andre/01-base.png",
    stand:[2,2,163,293],
    punch:[169,2,235,287],
    crouch:[408,2,160,219],
    motion:{"src":"assets/lutadores/andre/02-movimento.png","referenceHeight":293,"walk":[[2,2,198,299],[204,2,119,299],[327,2,200,294]],"jump":[[531,2,143,288],[678,2,151,213],[833,2,226,281]]},
    airSheet:{"src":"assets/lutadores/andre/07-soco-aereo.png","referenceHeight":423,"airPunch":[2,2,340,383]},
    hurt:{src:"assets/lutadores/andre/15-dor.png",frames:3,referenceHeight:300},
    reactions:{"src":"assets/lutadores/andre/08-reacoes.png","fall":[2,2,437,373],"down":[443,2,487,176],"defeat":[934,2,462,172],"win":[1400,2,289,482]},
    strikes:{"src":"assets/lutadores/andre/03-golpes.png","referenceHeight":293,"kick":[2,2,242,291],"lowKick":[248,2,272,219],"flyingKick":[524,2,287,201]},
    guardSheet:{"src":"assets/lutadores/andre/05-defesa.png","referenceHeight":293,"block":[2,2,138,288],"crouchBlock":[144,2,147,227]},
    upperSheet:{"src":"assets/lutadores/andre/06-uppercut.png","frames":[{"rect":[2,2,175,253],"foot":145,"fist":[152,78]},{"rect":[181,2,178,269],"foot":146,"fist":[157,32]},{"rect":[363,2,169,298],"foot":137,"fist":[127,13]}]}
  },
  specialName:"Questão de Ordem", superName:"Energético",
  special:{variants:[
    {effect:"scales",startup:5,active:5,recovery:8,reach:53,damage:5,push:0,launch:6,knockdown:false,cooldown:0},
    {effect:"protest",speech:"Protesto!",startup:4,active:4,recovery:8,reach:68,damage:4,push:1,cooldown:0},
    {effect:"lawBook",startup:10,active:5,recovery:18,reach:65,damage:15,push:6,launch:5,knockdown:true,knockdownOnBlock:true}
  ]},
  super:{effect:"energyDrink",startup:12,active:1,recovery:8,reach:0,damage:0,push:0,duration:360},
  quote:"O chapéu ficou no lugar."
});
