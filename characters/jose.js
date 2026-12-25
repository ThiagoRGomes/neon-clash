function configurarCaminhadaJose(sprite,arquivo){
  Object.assign(sprite.motion,{
    walkSrc:"assets/lutadores/jose/"+arquivo,walkReferenceHeight:290,stepLength:.15,
    walk:[[0,0,256,300],[256,0,256,300],[512,0,256,300],[0,304,256,300],[256,304,256,300],[512,304,256,300]]
  });
}
const joseTransformado=streetSprite("jose",{
  stand:[2,2,164,296],
  punch:[302,2,274,275],
  kick:[602,2,241,290],
  crouch:[902,2,211,205],
  rise:[2,303,173,297],
  land:[302,303,200,279],
  hurt:[602,303,215,285],
  fall:[902,303,286,238],
  down:[2,604,296,106],
  win:[302,604,239,293]
},[[2,2,316,381],[552,2,312,439],[1102,2,305,526],[2,532,459,332],[552,532,439,355],[1102,532,493,376]],true);
configurarCaminhadaJose(joseTransformado,"07-caminhada-transformado.png");
const joseSprite=streetSprite("jose",{
  stand:[2,2,160,289],
  punch:[298,2,255,278],
  kick:[594,2,241,287],
  crouch:[890,2,178,208],
  rise:[2,299,167,204],
  land:[298,299,214,280],
  hurt:[594,299,185,286],
  fall:[890,299,267,197],
  down:[2,596,292,82],
  win:[298,596,186,293]
},[[2,2,210,250],[349,2,205,308],[696,2,237,360],[2,366,343,256],[349,366,295,234],[696,366,313,234]]);
configurarCaminhadaJose(joseSprite,"06-caminhada.png");
joseSprite.roll={src:"assets/lutadores/jose/13-cambalhota.png",reference:400,scaleX:1,frames:[
  {until:2,height:288,offset:4},
  {until:5,rect:[10,137,407,327],height:211,offset:12},
  {until:8,rect:[489,131,549,330],height:213,offset:16},
  {until:12,rect:[1107,105,376,353],height:228,offset:5},
  {until:15,rect:[29,644,417,327],height:211,offset:-5},
  {until:18,rect:[552,604,447,372],height:240,offset:18},
  {until:21,rect:[1069,553,386,426],height:275,offset:3}
]};
joseTransformado.roll={src:"assets/lutadores/jose/14-cambalhota-transformado.png",reference:400,scaleX:1,frames:[
  {until:2,height:277,offset:4},
  {until:5,rect:[8,134,409,333],height:215,offset:12},
  {until:8,rect:[487,128,555,336],height:217,offset:16},
  {until:12,rect:[1100,104,390,357],height:230,offset:5},
  {until:15,rect:[28,641,419,330],height:213,offset:-5},
  {until:18,rect:[537,601,467,378],height:244,offset:18},
  {until:21,rect:[1066,550,394,432],height:279,offset:3}
]};
joseSprite.guardSheet={src:"assets/lutadores/jose/12-defesa.png",referenceHeight:630,
  crouchReferenceHeight:650,block:[150,0,378,615],crouchBlock:[730,76,355,475]};
joseTransformado.guardSheet={src:joseSprite.guardSheet.src,referenceHeight:630,
  crouchReferenceHeight:690,block:[150,624,378,625],crouchBlock:[717,701,375,480]};
for (const forma of [joseSprite, joseTransformado]) {
  const upper = forma.upperSheet;
  upper.referenceHeight = upper.frames[0].rect[3] * forma.stand[3] / forma.crouch[3];
}
function configurarBarraJose(sprite,arquivo,referencia,quadros,prefixo="barra"){
  const src="assets/lutadores/jose/"+arquivo;
  quadros.forEach(([x,y,w,h,eixo],i)=>{
    sprite.abilitySheet.poses[prefixo+i]={src,rect:[x,y,w,h],height:h/referencia,pivot:eixo/w};
  });
}
// Pegar, levantar, puxar, atingir, acompanhar e recolher. Eixo medido a partir da esquerda.
configurarBarraJose(joseSprite,"08-barra.png",442,[
  [54,139,409,345,181],[563,88,409,393,167],[1036,70,452,411,221],
  [44,584,458,416,65],[527,607,515,393,113],[1090,554,391,446,149]
]);
configurarBarraJose(joseTransformado,"09-barra-transformado.png",465,[
  [62,141,386,355,173],[565,65,386,428,165],[1039,46,432,446,218],
  [41,545,465,451,68],[547,568,490,428,93],[1079,533,399,463,160]
]);
configurarBarraJose(joseSprite,"10-barra-aerea.png",492,[
  [53,107,400,360,182],[561,61,387,403,164],[1054,49,372,410,209],
  [74,564,430,406,71],[615,575,435,387,57],[1093,547,397,420,155]
],"barraAr");
configurarBarraJose(joseTransformado,"11-barra-aerea-transformado.png",510,[
  [82,99,357,384,153],[558,49,379,434,167],[1037,29,407,414,226],
  [52,530,481,422,93],[576,543,442,401,96],[1070,515,414,422,178]
],"barraAr");
character({id:"jose", name:"José", type:"Potência", homeStage:"academia", heightCm:177, width:41, hp:108, speed:2.92, airSpeed:3.1, jump:12.4,
  power:1.07, startupScale:1.12, recoveryOffset:2, color:"#f19d64", shade:"#8a493a",
  sprite:joseSprite,
  boostedSprite:joseTransformado,
  castFrames:[[2,2,307,491],[392,2,329,490],[782,2,386,498]],
  specialName:"Barra Longa", superName:"Sobrecarga", quote:"Terminou a série!",
  special:{effect:"barbell",startup:11,active:6,recovery:21,reach:78,damage:15,push:11},
  super:{effect:"transform",startup:20,active:1,recovery:10,duration:360,damage:0,push:0}
});
