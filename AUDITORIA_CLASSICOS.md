# Histórico dos sete lutadores clássicos antes da limpeza

Esta contagem foi substituída pela [auditoria atual](AUDITORIA_SPRITES.md).

Revisei as miniaturas integrais dos 92 PNGs nas sete pastas de [assets/lutadores](assets/lutadores/). Encontrei **243 desenhos dos lutadores e 10 elementos independentes**, totalizando **253 desenhos**. Este levantamento mede o conteúdo das folhas, inclusive desenhos antigos, para orientar a revisão de arte.

## Critério de contagem

- Cada figura completa do lutador ocupa uma posição na folha e vale uma pose. Contam também as variações parecidas, as posições repetidas de um ciclo e as versões substituídas.
- Cada ilustração auxiliar em posição própria vale um elemento independente. Isso inclui objetos, fumaça, poeira e o figurante com bandeira.
- Itens dentro da composição de uma pose pertencem ao mesmo desenho, mesmo se o jogo recorta parte deles para outro uso. Exemplos são o gato, a guitarra, o narguilé, a fumaça na boca de João e os objetos junto às mãos de Bruno e de Mattew.
- Espelhamento, repetição de um recorte no tempo, efeitos programados e cópias WebP não acrescentam desenhos. A quantidade de poses que o jogo efetivamente usa precisa ser consultada no inventário de execução.

## Totais por pasta

| Pasta | PNGs | Poses | Elementos independentes | Total |
|---|---:|---:|---:|---:|
| [Thiago](assets/lutadores/thiago/) | 13 | 43 | 1 | 44 |
| [João](assets/lutadores/joao/) | 12 | 32 | 1 | 33 |
| [Felipe](assets/lutadores/felipe/) | 14 | 33 | 2 | 35 |
| [Junior](assets/lutadores/junior/) | 14 | 35 | 2 | 37 |
| [Bruno](assets/lutadores/bruno/) | 13 | 35 | 1 | 36 |
| [Mattew](assets/lutadores/mattew/) | 13 | 32 | 2 | 34 |
| [Nicolas](assets/lutadores/nicolas/) | 13 | 33 | 1 | 34 |
| **Total** | **92** | **243** | **10** | **253** |

## Desenhos em cada arquivo

Cada célula mostra **poses + elementos independentes**. Um número sozinho indica exclusivamente poses. O traço indica arquivo ausente. A primeira coluna contém o nome completo do PNG dentro da pasta de cada personagem.

| Arquivo | Thiago | João | Felipe | Junior | Bruno | Mattew | Nicolas |
|---|---:|---:|---:|---:|---:|---:|---:|
| 01-base.png | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| 02-movimento.png | 6 | 6 | 3 | 6 | 6 | 6 | 6 |
| 02b-cambalhota.png | 6 | — | — | — | — | — | — |
| 02b-caminhada.png | — | — | 4 | — | — | — | — |
| 03-golpes.png | 2 | 2 | 2 | 2 | 2 | 2 | 2 |
| 04-tecnicas.png | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 05-defesa.png | 3 | 2 | 2 | 2 | 2 | 2 | 2 |
| 06-uppercut.png | 3 | 3 | 3 | 3 | 3 | 3 | 3 |
| 07-soco-aereo.png | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| 08-reacoes.png | 4 | 4 | 4 | 4 | 4 | 4 | 4 |
| 09-habilidades.png | 2 + 1 | 2 + 1 | 2 + 1 | 2 + 1 | 2 + 1 | 2 + 1 | 2 + 1 |
| 09b-arranque.png | 3 | — | — | — | — | — | — |
| 09b-espelho.png | — | — | — | — | — | 0 + 1 | — |
| 09b-nota.png | — | — | 0 + 1 | — | — | — | — |
| 09c-poder-aereo.png | — | 1 | 1 | 1 | 1 | 1 | 1 |
| 10-especial.png | — | — | — | — | — | — | 1 |
| 10a-corrida.png | — | — | — | — | 3 | — | — |
| 10a-sopro.png | — | — | — | 2 + 1 | — | — | — |
| 10b-freada.png | — | — | — | — | 1 | — | — |
| 10b-salto.png | 3 | — | — | — | — | — | — |
| 10c-especial-aereo.png | — | 1 | 1 | — | — | 1 | 1 |
| 10c-tragada-aerea.png | — | — | — | 1 | — | — | — |
| 10d-sopro-aereo.png | — | — | — | 1 | — | — | — |
| 15-dor.png | 3 | 3 | 3 | 3 | 3 | 3 | 3 |

## Como ler as folhas compartilhadas

| Folha | Conteúdo visual e versões antigas |
|---|---|
| 01 | Base de guarda neutra, soco e agachamento. |
| 02 | Três passadas e três fases de salto. Felipe traz apenas o salto aqui e quatro passadas em 02b. Thiago usa seu 02b para a cambalhota. |
| 03 | Chute alto e uma versão antiga do golpe ascendente. |
| 04 | Chute baixo, outra versão do golpe ascendente, voadora e defesa antiga. |
| 05 | Bloqueio em pé e agachado. Thiago conserva um terceiro desenho de punho erguido. |
| 06 e 07 | Três fases do uppercut e, em folha própria, o soco aéreo. |
| 08 | Queda no ar, corpo de costas no chão, derrota de lado e comemoração. Os dois desenhos no chão têm funções diferentes. |
| 15 | Dor com recuo do tronco, contração do abdômen e rotação lateral. |

Os sete lutadores têm duas versões anteriores do uppercut em 03 e 04 e uma defesa anterior em 04. Somando a pose adicional de Thiago em 05, são **22 desenhos anteriores** nessas folhas. Eles já estão incluídos nos totais. O [desenho da arena](ui/arena.js) prioriza o uppercut em fases e as defesas da folha própria. Alguns recortes antigos continuam cadastrados ou servem de referência de escala.

## Habilidades, elementos separados e repetições

| Lutador | Poses de 09-habilidades.png | Elementos independentes e observações |
|---|---|---|
| Thiago | Braços estendidos em posição baixa e corpo horizontal junto ao chão. | Uma nuvem de poeira em 09. A primeira pose remete ao agarrão antigo. O arranque atual usa 09b. A pose horizontal difere do mergulho de braços abertos em 10b. |
| João | Sopro e gesto de erguer a foice e o martelo. | Um corredor com bandeira em 09. A multidão reaproveita o figurante. A fumaça tem um recorte próprio dentro da pose de sopro. |
| Felipe | Guitarra e gato. | Uma nota roxa antiga em 09 e uma nota metálica em 09b. A primeira e a terceira passadas de 02b têm silhuetas semelhantes. |
| Junior | Boné na mão e tragada no narguilé. | Uma fumaça roxa em 09 e outra mais clara em 10a. A folha 10a contém ainda duas poses com a mangueira. As versões aéreas de tragar e soprar ocupam arquivos próprios. |
| Bruno | Lançamento e passada longa. | Uma fralda isolada em 09, além da pequena fralda junto à mão. A corrida em 09 e os extremos de 10a têm silhuetas muito próximas. O quadro central de 10a recolhe a perna. |
| Mattew | Lançamento do espelho e comando da caravela. | Uma caravela em 09 e um espelho em 09b. O espelho pequeno junto à mão integra a pose de lançamento. |
| Nicolas | Arremesso e versão antiga com corrente metálica. | Uma bola de basquete em 09. A corrente está incorporada ao desenho antigo. O espirro da corrente de ar usa 10 e 10c. |

**Duplicatas e limpeza.** A comparação SHA-256 dos 92 arquivos não encontrou PNGs inteiros idênticos. As semelhanças entre poses são visuais e não comprovam igualdade de pixels. Antes de retirar uma versão antiga, conferir os recortes em [characters](characters/), a escala e as alternativas de desenho em [ui/arena.js](ui/arena.js) e [ui/ability-art.js](ui/ability-art.js). Vários desenhos antigos compartilham o mesmo PNG com uma pose ou um objeto em uso.
