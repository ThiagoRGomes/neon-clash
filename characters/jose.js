function configurarCaminhadaJose(sprite,arquivo){
  Object.assign(sprite.motion,{
    walkSrc:"assets/lutadores/jose/"+arquivo,walkReferenceHeight:290,stepLength:.15,
    walk:[[0,0,256,300],[256,0,256,300],[512,0,256,300],[0,304,256,300],[256,304,256,300],[512,304,256,300]]
  });
}
const joseTransformado=streetSprite("jose",[[2,2,164,296],[302,2,274,275],[602,2,241,290],[902,2,211,205],[2,308,215,300],[302,308,220,299],[602,308,173,297],[902,308,200,279],[2,614,214,290],[302,614,233,222],[602,614,215,285],[902,614,286,238],[2,920,296,106],[302,920,239,293],[602,920,283,290],[902,920,289,302]],[[2,2,316,381],[552,2,312,439],[1102,2,305,526],[2,532,459,332],[552,532,439,355],[1102,532,493,376]],true);
configurarCaminhadaJose(joseTransformado,"07-caminhada-transformado.png");
const joseSprite=streetSprite("jose",[[2,2,160,289],[320,2,255,278],[638,2,241,287],[956,2,178,208],[2,318,201,296],[320,318,208,295],[638,318,167,204],[956,318,214,280],[2,634,172,287],[320,634,181,234],[638,634,185,286],[956,634,267,197],[2,950,292,82],[320,950,186,293],[638,950,314,263],[956,950,291,312]],[[2,2,210,250],[349,2,205,308],[696,2,237,360],[2,366,343,256],[349,366,295,234],[696,366,313,234]]);
configurarCaminhadaJose(joseSprite,"06-caminhada.png");
joseSprite.guardSheet={src:"assets/lutadores/jose/12-defesa.png",referenceHeight:joseSprite.stand[3],
  block:[2,2,156,282],crouchBlock:[162,2,148,204]};
joseTransformado.guardSheet={src:"assets/lutadores/jose/13-defesa-transformado.png",referenceHeight:joseTransformado.stand[3],
  block:[2,2,157,289],crouchBlock:[163,2,166,213]};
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
