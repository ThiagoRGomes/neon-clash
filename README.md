# Neon Clash

![Thiago e seus rivais na arte de abertura de Neon Clash](assets/menu/rivais.png)

Um jogo de luta 2D para navegador em que os doze lutadores são amigos. Escolha um deles, entre numa roda de show ou num bar de rock em São Paulo e dispute uma melhor de três. Tem guitarra, fumaça de narguilé e até uma caravela portuguesa entre os especiais.

## Comece a jogar

**[Jogar Neon Clash online](https://neon-clash-hl19.onrender.com/)**. Para enfrentar um amigo, abram **Duelo → ONLINE** e compartilhem o código da sala.

**No celular**, toque em Iniciar jogo. O jogo solicita tela cheia em paisagem. Se o navegador não girar a tela automaticamente, vire o celular na horizontal. Use Pausa para voltar ao menu ou Sair da sala em partidas online. O VERSUS local fica disponível no computador.

**No mesmo computador**, abra `index.html` no navegador. Conecte o controle e aperte um botão para o navegador reconhecê-lo. Dois jogadores também podem dividir o teclado.

Em **Duelo → Dois jogadores locais**, a seleção de lutadores mostra **Entrada P1** e **Entrada P2**. Por padrão, o primeiro controle comanda P1 e P2 usa o teclado. Para inverter, selecione o controle em **Entrada P2**. Para jogar com dois controles, atribua um dispositivo a cada jogador. O navegador salva a escolha.

**Para jogar pela rede**, instale o Node.js 20 ou superior e execute na pasta do projeto:

```sh
npm ci
node server.cjs
```

Abra [o jogo no servidor local](http://localhost:8080). Para duelar, os dois jogadores devem acessar o mesmo servidor. O anfitrião cria a sala e compartilha o código com o amigo. [Guia de jogo online](COMO_JOGAR_ONLINE.md)

## Escolha seu modo

| Modo | Como funciona |
| --- | --- |
| Torre | Enfrente os outros onze lutadores. A CPU fica mais rápida a cada andar, e cada adversário luta em seu próprio cenário. |
| Duelo | Desafie a CPU, jogue com alguém ao lado ou crie uma sala online. |
| Treino | Experimente combos com regeneração de vida do adversário e especial sempre cheio. |

Na seleção, **Aleatório** sorteia o lutador do lado ativo. Em duelos e no treino, escolha a arena ou use **Sortear cenário**.

### Arenas dos lutadores

Na torre, cada rival recebe o jogador em sua arena. Nos duelos e no treino é possível escolher qualquer uma das treze arenas, incluindo Bar de Rock e Liberdade à Noite.

| Lutador | Arena |
| --- | --- |
| Thiago | Rua dos Sabores |
| João | Rua Augusta |
| Felipe | Roda do Show |
| Bruno | Laje da Quebrada |
| Junior | Lounge da Brasa |
| Mattew “Hi” | Caravela em Alto-Mar |
| Nicolas | Quadra Street |
| André | UEMG · Frutal |
| Jhonny | Roda de Capoeira |
| Luca | Aeroporto de Guarulhos |
| José | Academia de José |
| Karen | Bar de Rock |

**André** alterna entre balança, protesto e Vade Mecum. Outro ataque reinicia a sequência. A balança levanta o rival e o protesto atinge quem estiver perto; ambos ficam disponíveis assim que termina a recuperação do golpe. O Vade Mecum derruba até na defesa e tem recarga de dois segundos. O energético acelera o deslocamento e encurta a preparação e a recuperação dos ataques por seis segundos de combate.

**Jhonny** usa a meia-lua em pé ou mergulha em diagonal ao ativá-la no ar. Seu especial começa com uma voadora. Um acerto limpo abre a sequência de quatro chutes adicionais.

## Controles padrão

| Ação | P1 | P2 | Gamepad padrão |
| --- | --- | --- | --- |
| Movimento, pulo e agachamento | WASD | Setas | Direcional ou analógico esquerdo |
| Soco / chute | F / G | K / L | X / A (□ / ×) |
| Poder / especial | R / T | O / P | Y / B (△ / ○) |
| Dash | Shift esquerdo | Shift direito | RB / R1 |
| Pausa local | Esc | Esc | Start |

Para dar um dash, também vale tocar duas vezes na mesma direção horizontal pelo teclado, direcional, analógico ou tela. Solte a direção entre os toques.

Nos menus, navegue com o direcional ou analógico, confirme com **A / ×** e volte com **B / ○**. Em **Controles**, escolha o dispositivo e o jogador, selecione um comando e pressione a nova tecla ou botão. Os ajustes ficam salvos no navegador. O remapeamento do controle vale para a luta.

Segure **E** (P1), **I** (P2) ou **L1/LB** (controle) para defender, combine agachar + soco para um uppercut ou chute durante o pulo para uma voadora. A tecla **H** mostra as caixas de ataque e colisão.

## Por dentro do jogo

O cliente usa JavaScript e Canvas 2D, sem etapa de build. O servidor Node.js conecta os jogadores da sala. No duelo online, os navegadores trocam comandos por WebRTC e desenham a luta localmente. O rollback corrige a simulação quando chega um comando diferente do previsto.

| Pasta | Conteúdo |
| --- | --- |
| `engine/` | Física, combate, leitura de entradas e loop |
| `characters/` | Configurações e golpes dos doze lutadores |
| `ai/` | CPU e progressão da torre |
| `ui/` | Menus, navegação, HUD e desenho da luta |
| `assets/` | Sprites, cenários e arte do menu |

Para adicionar alguém ao elenco, siga o [guia de criação de personagens](COMO_CRIAR_PERSONAGEM.md). Para rodar os testes, execute `node --test`.


## Pontuação arcade

O HUD mostra os pontos de cada lado e o HI-SCORE salvo neste navegador para o modo atual. Golpes limpos rendem 10 pontos por ponto de vida retirado. Quem ganha o round recebe 50 pontos por segundo restante, até 1.000 pela porcentagem de vida conservada e mais 3.000 por PERFECT. Perder vida na defesa também cancela o PERFECT. Ao fechar a melhor de três, cada lado recebe 100 pontos por round vencido; o vencedor ganha mais 500, com 200 extras por 2 × 0.

A torre acumula os andares e o duelo online acumula as revanches da sala. No duelo local os dois jogadores disputam o recorde; contra a CPU conta o lado humano e, no online, o jogador deste navegador. O treino fica fora do placar.

## Imagens da versão online

O servidor usa cópias WebP com cache de até um ano. Cada URL inclui uma versão calculada a partir da imagem. A abertura local pelo arquivo HTML continua usando os PNGs originais.

Ao alterar os PNGs de `assets/`, gere as cópias na raiz do projeto com Node 24. A dependência sharp só é necessária nessa etapa.

```sh
npm install --no-save --package-lock=false sharp@0.35.5
node scripts/webp.cjs
npm test
```

Inclua as alterações em `webp/` e o manifesto junto com a arte original no commit.
