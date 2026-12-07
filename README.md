# Neon Clash

![Thiago e seus rivais na arte de abertura de Neon Clash](assets/menu/rivais.png)

Um jogo de luta 2D para navegador em que os sete lutadores são amigos. Escolha um deles, entre numa roda de show ou num bar de rock em São Paulo e dispute uma melhor de três. Tem guitarra, fumaça de narguilé e até uma caravela portuguesa entre os especiais.

## Comece a jogar

**No mesmo computador**, abra `index.html` no navegador. Conecte o controle e aperte um botão para o navegador reconhecê-lo. Dois jogadores também podem dividir o teclado.

Em **Duelo → Dois jogadores locais**, a seleção de lutadores mostra **Entrada P1** e **Entrada P2**. Por padrão, o primeiro controle comanda P1 e P2 usa o teclado. Para inverter, selecione o controle em **Entrada P2**. Para jogar com dois controles, atribua um dispositivo a cada jogador. O navegador salva a escolha.

**Para jogar pela rede**, instale o Node.js 20 ou superior e execute na pasta do projeto:

```sh
node server.cjs
```

Abra [o jogo no servidor local](http://localhost:8080). Para duelar, os dois jogadores devem acessar o mesmo servidor. O anfitrião cria a sala e compartilha o código com o amigo. [Guia de jogo online](COMO_JOGAR_ONLINE.md)

## Escolha seu modo

| Modo | Como funciona |
| --- | --- |
| Torre | Enfrente os outros seis lutadores. A CPU fica mais rápida a cada andar, e os seis cenários entram em ordem aleatória. |
| Duelo | Desafie a CPU, jogue com alguém ao lado ou crie uma sala online. |
| Treino | Experimente combos com regeneração de vida do adversário e especial sempre cheio. |

Na seleção, **Aleatório** sorteia o lutador do lado ativo. Em duelos e no treino, escolha a arena ou use **Sortear cenário**.

## Controles padrão

| Ação | P1 | P2 | Gamepad padrão |
| --- | --- | --- | --- |
| Movimento, pulo e agachamento | WASD | Setas | Direcional ou analógico esquerdo |
| Soco / chute | F / G | K / L | X / A (□ / ×) |
| Poder / especial | R / T | O / P | Y / B (△ / ○) |
| Dash | Shift esquerdo | Shift direito | RB / R1 |
| Pausa local | Esc | Esc | Start |

Nos menus, navegue com o direcional ou analógico, confirme com **A / ×** e volte com **B / ○**. Em **Controles**, escolha o dispositivo e o jogador, selecione um comando e pressione a nova tecla ou botão. Os ajustes ficam salvos no navegador. O remapeamento do controle vale para a luta.

Segure para trás para defender no impacto, combine agachar + soco para um uppercut ou chute durante o pulo para uma voadora. A tecla **H** mostra as caixas de ataque e colisão.

## Por dentro do jogo

O cliente usa JavaScript e Canvas 2D, sem etapa de build. O servidor Node.js cuida das salas e simula as partidas online.

| Pasta | Conteúdo |
| --- | --- |
| `engine/` | Física, combate, leitura de entradas e loop |
| `characters/` | Configurações e golpes dos sete lutadores |
| `ai/` | CPU e progressão da torre |
| `ui/` | Menus, navegação, HUD e desenho da luta |
| `assets/` | Sprites, cenários e arte do menu |

Para adicionar alguém ao elenco, siga o [guia de criação de personagens](COMO_CRIAR_PERSONAGEM.md). Para rodar os testes, execute `node --test`.

