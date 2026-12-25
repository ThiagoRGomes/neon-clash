# Neon Clash • Guia de sprites de lutadores

Use este guia como ficha de produção de cada personagem. Ele descreve o que deve aparecer na tela. Uma pose pode usar um desenho exclusivo, reutilizar outro quadro ou combinar arte e efeitos do Canvas. Registre a escolha em cada item. O inventário de quadros efetivamente usados pelo jogo é separado deste checklist.

Para a configuração técnica, consulte [Como criar personagem](COMO_CRIAR_PERSONAGEM.md), [a base do elenco](characters/base.js), [o desenho da arena](ui/arena.js) e [o desenho dos poderes](ui/ability-art.js).

O [inventário](INVENTARIO_DE_SPRITES.md) define o mesmo número de desenhos por ação para todo o elenco, incluindo transformações. Apenas poderes e especiais podem variar. Cada dash mantém sua identidade visual.

## 1. Fixar a identidade antes de animar

- [ ] Identificar o lutador, seu arquivo em `characters/<id>.js`, a pasta `assets/lutadores/<id>/` e a pose base aprovada.
- [ ] Definir altura em centímetros, porte, postura, inclinação, largura dos ombros e tamanho da cabeça. Comparar lado a lado com alguém do elenco de altura próxima.
- [ ] Registrar rosto de perfil, cabelo, barba, óculos, piercings, tatuagens, lado anatômico de cada acessório, roupa, calçados e paleta de luz e sombra.
- [ ] Desenhar de corpo inteiro voltado à direita, fundo transparente, com espaço para mãos, pés, cabelo e objetos. Conferir também o espelhamento. Separar textos da imagem para preservar a leitura.
- [ ] Conferir a pose em guarda neutra e sua apresentação na seleção. Se houver retrato próprio, validar o enquadramento do rosto.

Produzir primeiro uma prévia pequena de um lutador. Guardar rascunhos fora dos ativos em uso. Depois da aprovação, usar a mesma referência nas folhas seguintes. Recomenda-se revisar por lotes seguindo as etapas abaixo.

## 2. Locomoção e guarda

- [ ] **Base** — postura de luta relaxada, mãos prontas. Identificar como a respiração ou a oscilação é feita.
- [ ] **Caminhada** — contato, transferência de peso, passagem e contato com o pé oposto. Desenhar seis quadros distintos por forma. Testar o ciclo contínuo, a inversão para recuar e a parada. O pé de apoio deve acompanhar o chão e a cabeça manter escala estável.
- [ ] **Pulo** — impulso, subida, ápice, descida e retorno ao chão. Identificar quais fases compartilham desenho. Dobrar as pernas no ar. Manter sombra e poeira separadas do lutador.
- [ ] **Agachamento** — quadril baixo, joelhos dobrados, tronco com volume natural. Comparar com a guarda baixa.
- [ ] **Defesa em pé e abaixada** — antebraços protegendo o rosto, mãos anatomicamente corretas. Checar recuo no bloqueio, soltura da defesa e volta à posição anterior. Usar a mesma iluminação da base.
- [ ] **Dash para frente e para trás** — registrar as duas direções conforme a seção seguinte.

### Identidade do dash

Cada lutador deve ter um gesto reconhecível, mesmo quando vários usam a mesma família de dash. Registrar como ele prepara o movimento, transfere o peso, atravessa o espaço e freia. Diferenciar pelo menos a silhueta, o ritmo ou o apoio, respeitando o físico e os acessórios. Por exemplo, duas cambalhotas podem usar ombro e giro compacto em um lutador e uma entrada baixa apoiada na mão em outro.

Verificar avanço e recuo olhando para o adversário. A inversão dos quadros é válida quando entrada, apoios e saída continuam naturais. Caso contrário, planejar a variante de recuo. Comparar a distância percorrida com o contato no solo e conferir as transições para defesa, ataque e repouso.

Referência implementada em [Thiago](characters/thiago.js) e [sua folha de cambalhota](assets/lutadores/thiago/02b-cambalhota.png). Todo o elenco segue `defaultDashSteps` em `engine/fight.js`, com 108 unidades em 21 quadros (350 ms) em espaço livre. A sequência visual de `sprite.roll.frames` usa limite de tempo `until`, recorte `rect`, altura `height` e ajuste `offset`. Use `lift` para elevar o desenho e `mirror` para inverter um quadro em relação ao sentido do lutador. A entrada e a saída podem usar o agachamento. A Engenharia valida separadamente distância, colisões e invulnerabilidade.

## 3. Ataques comuns

Para cada ataque, conferir preparação, contato, extensão e recuperação. Marcar o instante em que a mão ou o pé deve alcançar o adversário. Reaproveitar quadros de retorno quando o movimento for convincente.

- [ ] **Soco em pé** — extensão do punho, giro do ombro e mão oposta em proteção.
- [ ] **Chute em pé** — perna recolhida, extensão e retorno ao apoio.
- [ ] **Chute baixo** — apoio no chão, quadril baixo e perna estendida. Preservar o comprimento do tronco.
- [ ] **Uppercut** — carregar agachado, subir girando o tronco e terminar com o punho acima da cabeça. Marcar pé e punho em cada quadro para posicionar o corpo e o arco do golpe. Comparar cabeça e ombros com a base durante toda a subida.
- [ ] **Soco aéreo** — braço estendido, pernas recolhidas, saída para a queda.
- [ ] **Voadora** — uma perna estendida e a outra dobrada. Verificar a transição ao tocar o chão.

## 4. Impactos e encerramento

- [ ] **Dor** — prever três expressões e silhuetas distintas, por exemplo rosto virado, tronco recolhido e peito recuando. Conferir a alternância em uma sequência rápida e a separação entre dano e bloqueio.
- [ ] **Queda** — reação ao lançamento, corpo no ar, contato com o chão, repouso temporário e retorno à guarda. Conferir o piscar da invulnerabilidade ao levantar.
- [ ] **Derrota** — pose final no chão, expressão de derrota e marcas de impacto. Registrar se compartilha quadro com a queda temporária.
- [ ] **Vitória** — manter o último golpe visível durante o K.O. e iniciar a comemoração com o anúncio do vencedor. Testar também no pódio da torre.

## 5. Poder, especial e variações do elenco

No código, `special` corresponde ao **poder**, `super` ao **especial** e `power` ao multiplicador de dano. Conferir a configuração de cada lutador antes de nomear as folhas.

- [ ] Separar preparação, uso do objeto, lançamento ou contato, sustentação, término e recuperação. Prever o que acontece ao errar, acertar, ser bloqueado ou interrompido.
- [ ] Para cada ação permitida no ar, desenhar a postura suspensa e a saída para a descida. Conferir pernas, mãos e objetos durante a pausa. Indicar ações exclusivas do chão.
- [ ] Identificar origem, direção e tamanho de cada efeito. Diferenciar objeto carregado na mão, projétil independente, efeito preso ao corpo e elemento fixo na arena.
- [ ] Se houver transformação, revisar novamente as seções 1 a 4 e os poderes disponíveis na forma alternativa. Incluir transições de entrada, expiração e interrupção.

### Referências para as exceções de cada lutador

| Lutador | Poder | Especial e detalhes a verificar |
|---|---|---|
| [Thiago](characters/thiago.js) | Barrigada com preparação, avanço e retorno. Preservar altura e volume. | Impulso diagonal, subida, mergulho de barriga, impacto e rachaduras. Testar contato na subida, salto livre e queda direta no uso aéreo. |
| [João](characters/joao.js) | Sopro em cone partindo da boca. | Erguer foice e martelo sem reduzir o corpo. Multidão separada, em escala humana, acompanhando a frente dos impactos. |
| [Felipe](characters/felipe.js) | Sacar a guitarra, acertar com o instrumento e lançar a nota metálica. | Segurar o gato e alinhar o jato contínuo ao animal durante toda a emissão. |
| [Bruno](characters/bruno.js) | Soltar a fralda pela mão, inclusive na diagonal aérea. | Grito em balão, arrancada, corrida, travessia do alvo e frenagem. Exclusivo do chão. |
| [Junior](characters/junior.js) | Retirar o boné, revelar a careca e emitir clarão radial. | Inspirar pelo narguilé e soprar as rajadas. No ar, sustentar o equipamento com a mão. |
| [Mattew “Hi”](characters/mattew.js) | Arremessar o espelho e exibir a fala. | Caravela atrás do lutador, com canhões e disparos independentes. Manter o navio no chão durante a conjuração aérea. |
| [Nicolas](characters/nicolas.js) | Preparar a bola de basquete e soltá-la pelas mãos. | Espirro e corrente de ar ampla para frente. Preservar a escala da cabeça entre as poses. |
| [André](characters/andre.js) | Balança de baixo para cima, protesto apontando com explosão radial e livro erguido para golpear o chão. Verificar as variantes aéreas e o reinício da sequência após um ataque básico. | Beber o energético e mostrar a aceleração. Verificar a leitura das poses com a cadência aumentada. |
| [Jhonny](characters/jhonny.js) | Meia-lua com arco amplo no chão. No ar, recolher a perna, girar e mergulhar em diagonal. | Voadora de entrada. Ao conectar, recolher e alternar chutes médios e altos, com finalização forte no décimo acerto. Conferir também quando erra. |
| [Luca](characters/luca.js) | Preparar e lançar o patinho de borracha. | Olhar e apontar para o alto. Patinho gigante cai sobre o alvo. Separar o objeto do gesto nas versões terrestre e aérea. |
| [José](characters/jose.js) | Pegar a barra, puxar para trás, golpear e recuperar. Cobrir chão e ar nas formas normal e transformada. | Ativação com seringa, musculatura ampliada, moletom rasgado consistente, aura e impacto reforçado. Preservar óculos e barba curta. |
| [Karen](characters/karen.js) | Grande nuvem lenta saindo da boca. Preservar o POD na mão. | Inspirar e soprar a cada uma das três ondas, inclusive no ar. Manter cabelo solto, tatuagens e roupa em todas as fases. |

## 6. Entrega à Engenharia e validação

- [ ] Entregar PNGs aprovados, caminho, ordem de leitura, nomes das ações, duração e recortes `[x, y, largura, altura]` em pixels a partir do canto superior esquerdo. Incluir altura de referência, ponto de apoio, pivô, deslocamentos e pontos de emissão quando aplicáveis.
- [ ] Conferir proporções usando a mesma referência corporal. Punhos elevados, armas e fumaça podem aumentar o recorte sem alterar a escala do lutador. A simulação usa passos de 1/60 s.
- [ ] Ao usar `streetSprite`, informe `stand, punch, kick, crouch, fall, down, win` por nome e inclua `rise, land, hurt` apenas quando vierem da mesma folha. Configure defesa e caminhada separadamente. A segunda folha usa `coil, lift, finish, lowKick, airPunch, flyingKick`. Outros formatos podem definir recortes próprios.
- [ ] Verificar reaproveitamentos. A base pode repetir poses de caminhada e salto, usar `down` na derrota e priorizar `hurtPose` sobre a folha de dor. Conferir qual quadro aparece em jogo. Na forma fortalecida, validar também `boostedSprite`.
- [ ] Revisar contorno preto, brilho, partículas, pequenos jatos de impacto, arcos, fumaça, falas, foco do especial e efeitos no chão. Evitar duplicar na folha os efeitos que o Canvas já desenha.
- [ ] Conferir pré-carregamento dos arquivos novos. Após alterações nos PNGs, a Engenharia atualiza os WebPs e o manifesto com `node scripts/webp.cjs` e executa `npm test`.
- [ ] Testar em treino dos dois lados, junto ao canto e em distâncias diferentes, com e sem as caixas de colisão da tecla **H**. Verificar o primeiro uso de cada pose, transições rápidas, ataques simultâneos, fim de round e reinício.

### Ficha curta para copiar por ação

| Campo | Preencher |
|---|---|
| Lutador e referência aprovada | |
| Ação, forma, direção e chão/ar | |
| Arquivo e recortes em ordem | |
| Quadros novos, reutilizados e efeitos de Canvas | |
| Escala, apoio, pivô e emissão | |
| Ritmo, contato e retorno | |
| Prévia aprovada e teste em jogo | |
