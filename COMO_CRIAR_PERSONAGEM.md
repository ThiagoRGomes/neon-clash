# Como criar um personagem

Abra `index.html` no navegador para jogar. Os scripts clássicos carregam em ordem e funcionam por arquivo, inclusive offline. Escolha o modo, selecione os lutadores no quadro e confirme o cenário. Em Duelo contra a CPU, você também escolhe a dificuldade. Vence quem ganhar dois rounds. O timer começa em 99 segundos e compara a **porcentagem de vida restante** ao esgotar. Empates repetem o round.

## Adicionar alguém à seleção

1. Copie `characters/mattew.js` para `characters/bia.js`.
2. Troque a configuração pela do exemplo abaixo.
3. Em `index.html`, logo após o script de Nicolas, inclua `<script src="characters/bia.js"></script>`. A chamada a `character()` registra o lutador nos dois seletores, inclusive para jogar contra a CPU.

```js
character({
  id: "bia", name: "Bia", type: "Ágil",
  color: "#92ed71", shade: "#429957", quote: "Essa foi minha!",
  hp: 95, speed: 3.5, width: 28, height: 68, jump: 11, power: 1,
  cooldown: 120, specialName: "Investida", superName: "Cometa",
  special: { startup: 5, active: 8, recovery: 15, advance: 5, reach: 34, damage: 10, push: 4 },
  super: { startup: 10, active: 1, recovery: 24, projectile: 8, reach: 42, damage: 28, push: 8 }
});
```

## Ajustar a ficha

Para balancear o porte, configure `hp` (vida), `speed` (pixels por passo ao andar) e `power` (multiplicador de dano, inclusive de poderes e especiais). Use `basicDamageBonus` para somar dano base aos socos e chutes, incluindo o uppercut, antes de aplicar `power`. O bônus padrão é zero. Use `startupScale` para multiplicar a preparação dos golpes básicos (1 por padrão) e `recoveryOffset` para somar passos à recuperação (0 por padrão). Ambos se aplicam aos ataques aéreos. O uppercut mantém os tempos próprios da técnica. A preparação é arredondada ao passo inteiro mais próximo. Os poderes e os especiais têm tempos próprios.

`characters/base.js` contém os valores padrão e os golpes comuns. Cada personagem fornece a identidade, as duas cores, a fala de vitória e as definições de poder e especial. A simulação em `engine/loop.js` executa 60 passos por segundo. A arena mede 960 × 360 pixels lógicos.

| Campo | Efeito |
| --- | --- |
| hp, power | Vida inicial e multiplicador do dano de todos os golpes. |
| width, height | Dimensões da hurtbox em pé. Agachar reduz a altura para 64%. |
| speed, jump | Deslocamento horizontal por passo e velocidade vertical inicial do pulo. |
| cooldown | Passos até poder usar outro poder, contados desde o início do golpe. |
| startup, active, recovery | Passos de preparação, contato e recuperação. O primeiro passo ativo é startup + 1. Use inteiros positivos. |
| reach | Alcance horizontal do golpe ou largura do projétil. |
| damage, push | Dano antes de power e velocidade inicial do recuo no impacto. |
| advance | Deslocamento para a frente por passo ativo. Use para investidas. |
| projectile | Velocidade do projétil em pixels por passo. Ele nasce no primeiro passo ativo e desaparece ao acertar ou sair da arena. |

Em `moves`, `light` define o soco, `heavy` o chute e `uppercut` o gancho. A postura seleciona `lowKick` (chute agachado) ou `flyingKick` (voadora). Em `sprite.strikes`, indique a folha do chute em pé. Em `sprite.techniques`, indique `src` e os quatro recortes `lowKick`, `uppercut`, `flyingKick` e `block`. A altura do recorte de uppercut define a escala dessa folha. Use `sprite.guardSheet` para as poses de defesa: configure `src`, `block` e `crouchBlock`. Os dois desenhos usam a altura de `block` como referência e a mesma escala nos dois eixos. Um recorte opcional `uppercut` nesta folha substitui o da folha de técnicas. Ajuste `boxTop` e `boxHeight` como frações da altura do corpo e `launch` como impulso vertical no acerto. Para um golpe parado, omita `advance` e `projectile`. Para personalizar apenas o forte, inclua `moves: { ...moves, heavy: { ...moves.heavy, damage: 16, startup: 12 } }` na ficha. O poder usa cooldown. O especial consome 100 de energia. O alvo ganha energia ao receber dano. O atacante ganha energia com golpes comuns e poderes. A resolução de acertos, hitstop e recuperação fica em `engine/fight.js`. As chaves internas `special` e `super` correspondem respectivamente a Poder (R/O) e Especial (T/P). As mecânicas temáticas ficam em `engine/abilities.js`, e a arte em `ui/ability-art.js`. Na ficha, `effect` seleciona o comportamento. Em `sprite.abilitySheet`, informe `src` e os recortes `power`, `ultimate` e `prop`. Cada recorte usa [x, y, largura, altura].

Para alinhar um projétil à mão ou à boca, configure `pivot` (posição horizontal dos pés) e `outlet: [x, y]` em `sprite.abilitySheet`. As coordenadas vão de 0 a 1 dentro do recorte completo de `power`, com origem no canto superior esquerdo e o personagem olhando para a direita. A simulação espelha o ponto automaticamente. `powerHeight` ajusta a altura visual em relação à pose em pé. Use `trim` quando a ilustração já contiver parte do projétil à direita da mão. Para usar outro arquivo de arte para o projétil, defina `propSrc` e seu recorte `prop`.

## Usar o molde ilustrado dos lutadores

Cada lutador tem arte própria em `assets/lutadores/<id>/`. Para adicionar seu amigo, desenhe guarda em pé, ataque estendido e defesa agachada de corpo inteiro, olhando para a direita, em um PNG transparente. Mantenha a mesma escala de cabeça, roupa e calçado entre as poses. Deixe a sola dos pés na borda inferior de cada recorte. Informe a altura real em `heightCm` (0,58 pixel lógico por centímetro) ou a altura em pixels em `height`, a largura de colisão em `width` e a largura da ilustração em `sprite.widthScale` (padrão 1).

Na ficha do lutador, adicione os recortes em pixels da sua própria imagem. Cada lista contém **x, y, largura e altura**, medidos a partir do canto superior esquerdo. Este exemplo supõe um PNG de 900 × 400:

```js
sprite: {
  src: "assets/lutadores/bia/01-base.png",
  stand:  [0,   0,   200, 400],
  punch:  [220, 40,  410, 360],
  crouch: [650, 140, 240, 260]
},
```

A altura da guarda define a escala. O motor espelha a figura, ancora os pés, escolhe a pose de ataque ao terminar a preparação e usa a pose baixa ao agachar. As caixas físicas podem ser conferidas com H.

### Caminhada e pulo

Cada lutador tem uma folha `02-movimento.png` na própria pasta. Na ficha, `sprite.motion.src` identifica o PNG e `referenceHeight` indica a altura em pixels de uma pose ereta nessa folha. Use a mesma escala para os desenhos da folha. A caminhada aceita quatro quadros distintos ou três em sequência 0–1–2–1. Felipe usa uma folha separada para os passos, indicada por `walkSrc` e `walkReferenceHeight`.

- Em `walk`, informe três recortes: primeiro pé à frente, pés passando um pelo outro, outro pé à frente. O ciclo usa os índices 0, 1, 2, 1 e avança conforme a distância percorrida.
- Em `jump`, informe os três recortes de subida, ápice e queda. O motor usa a velocidade vertical para escolher o quadro e eleva os pés quando os joelhos se recolhem.

Cada recorte usa o mesmo formato de quatro números do exemplo acima. Para implementar animações adicionais específicas de um lutador, use o método abaixo.

## Animação personalizada por spritesheet

O ponto de extensão é `render(ctx, fighter, tick)` na configuração. Sem essa função, `ui/arena.js` desenha o corpo de retângulos. Salve uma spritesheet em `assets/lutadores/bia/01-base.png`. No início de `characters/bia.js`, crie `const biaSheet = new Image(); biaSheet.src = "assets/lutadores/bia/01-base.png";`. Adicione o método abaixo ao objeto passado a `character`. Este exemplo usa cinco colunas de 64 × 96, com o lutador olhando para a direita e os pés na base do quadro.

```js
render(ctx, f, tick) {
  if (!biaSheet.complete || !biaSheet.naturalWidth) return;
  const column = f.move ? 4 : f.state === "walk" ? 1 + Math.floor(tick / 7) % 2 : f.crouch ? 3 : 0;
  ctx.save();
  ctx.translate(Math.round(f.x), Math.round(f.y));
  ctx.scale(f.face, 1);
  ctx.globalAlpha = f.flash && tick % 2 ? 0.5 : 1;
  ctx.drawImage(biaSheet, column * 64, 0, 64, 96, -32, -96, 64, 96);
  ctx.restore();
}
```

Use `f.frame` para sincronizar a animação com as fases de ataque. Use `f.y < FLOOR` para a pose aérea. Com H, confira a hurtbox verde e as hitboxes vermelhas de contato. O recorte da imagem e as caixas físicas são independentes.

## Controles e módulos

P1 usa A/D, W para pular, S para agachar, Shift esquerdo para dash e F/G/R/T para soco, chute, poder e especial. P2 usa as setas, Shift direito e K/L/O/P. Para o uppercut, segure para baixo no chão e aperte soco (S + F ou ↓ + K). Agachado + chute (S + G ou ↓ + L) acerta rente ao chão. Chute durante o pulo (G ou L) faz uma voadora que termina ao pousar. O uppercut lança o adversário quando acerta a curta distância. O bloqueio evita o lançamento. Segure para trás para recuar com passos. Diante de um golpe próximo ou projétil que se aproxima, o lutador firma os pés em defesa e volta a recuar quando passa a ameaça. Durante o pulo, F ou K executa o soco aéreo. A ficha usa `sprite.airSheet` com `src`, `airPunch` e `referenceHeight` para a pose. Esc pausa e sair da janela também pausa a partida. Alguns teclados limitam combinações simultâneas. Em **Controles**, escolha P1 ou P2, clique no comando e pressione a nova tecla. Os atalhos ficam salvos neste navegador. Os padrões estão em `engine/input.js`, e os rótulos em `ui/controls.js`.

- `engine/physics.js` define chão, limites, hurtboxes e hitboxes.
- `engine/fight.js` controla estados, gravidade, projéteis e troca de golpes.
- `ai/bot.js` produz comandos no mesmo formato do teclado. A dificuldade altera o intervalo entre decisões.
- `ui/screens.js` gerencia título, seleção, HUD, pausa, rounds, vitória e revanche.
- `ui/arena.js` desenha cenário, lutadores, partículas e tremor.

### Quedas e comemoração

Para desenhar o uppercut, use `sprite.upperSheet` com `src` e três itens em `frames`, na ordem preparação, subida e punho acima da cabeça. Em cada item, `rect` guarda o recorte [x, y, largura, altura], `foot` marca a distância horizontal do pé de apoio à borda esquerda do recorte e `fist` marca [x, y] do punho dentro do recorte. Alinhe o chão à borda inferior dos três recortes. O segundo desenho define a escala comum. Veja a ficha de Thiago como exemplo.

Em `sprite.reactions`, informe o PNG transparente em `src` e os recortes `fall` (queda no ar), `down` (no chão), `defeat` (derrota com marcas no rosto) e `win` (comemoração). Cada recorte usa [x, y, largura, altura] em pixels. Desenhe o lutador voltado para a direita, com a base do corpo próxima da borda inferior do recorte. O jogo espelha a arte e ajusta a escala pela altura do personagem.

Para as poses de dor, use `sprite.hurt` com `src`, `frames` e `referenceHeight`. Coloque os quadros em uma única linha de células de mesma largura, com os pés centralizados na base. Use a altura em pixels que o lutador teria em pé como `referenceHeight`. Cada acerto recebido avança uma pose, inclusive durante combos. Bloqueios e quedas usam seus próprios desenhos.

O chute forte em pé, o uppercut e os acertos finais dos especiais derrubam ao acertar. Em qualquer golpe, configure `knockdown: true` para causar queda ou `knockdown: false` para permitir que o alvo continue em pé. `launch` ajusta o impulso vertical em pixels por passo. Ao esgotar a vida, qualquer golpe causa a queda de derrota.

## Onde encontrar as imagens

Cada pasta em `assets/lutadores/` usa a mesma ordem numérica.

| Prefixo | Conteúdo |
| --- | --- |
| 01 | Poses base |
| 02 | Movimento e caminhada |
| 03 | Golpes básicos |
| 04 | Técnicas situacionais |
| 05 | Defesa em pé e abaixada |
| 06 | Sequência do uppercut |
| 07 | Soco no ar |
| 08 | Queda, derrota e vitória |
| 09–10 | Poderes, especiais, efeitos e objetos do lutador |

As letras agrupam folhas complementares. Por exemplo, os passos de Felipe ficam em `assets/lutadores/felipe/02b-caminhada.png`. Ao substituir uma folha com recortes diferentes, atualize as coordenadas em `characters/<id>.js`.

Os cenários ficam em `assets/cenarios/` e a ilustração de abertura em `assets/menu/rivais.png`. As folhas originais compartilhadas, versões anteriores e personagens descartados ficam em `arquivo/arte/`, fora das imagens carregadas pelo jogo.
