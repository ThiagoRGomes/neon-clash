# Inventário de sprites

Gerado por `node scripts/inventario-sprites.cjs`. Use `node scripts/inventario-sprites.cjs --check` para conferir a atualização. Consulte o [guia de arte](GUIA_DE_SPRITES.md) para as variações de poder e especial.

Os números contam recortes distintos configurados por ação e forma. Espelhamento, repetição, efeitos e tempo em tela não acrescentam desenhos. A conferência visual em jogo continua necessária.

Meta de 34 poses básicas por forma. O dash pode reutilizar os seis quadros no recuo. Só poderes e especiais variam em quantidade.

| Forma | Base | Agachar | Andar | Pular | Dash próprio | Defesa em pé / baixa | Soco / chute / rasteira | Uppercut | Soco aéreo / voadora | Dor | Queda / chão / derrota / vitória |
|---|---|---|---|---|---|---|---|---|---|---|---|
| **Padrão** | 1 | 1 | 6 | 3 | 6 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [Thiago](assets/lutadores/thiago/) | 1 | 1 | 3 | 3 | 6 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [João](assets/lutadores/joao/) | 1 | 1 | 3 | 3 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [Felipe](assets/lutadores/felipe/) | 1 | 1 | 4 | 3 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [Junior](assets/lutadores/junior/) | 1 | 1 | 3 | 3 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [Bruno](assets/lutadores/bruno/) | 1 | 1 | 3 | 3 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [Mattew “Hi”](assets/lutadores/mattew/) | 1 | 1 | 3 | 3 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [Nicolas](assets/lutadores/nicolas/) | 1 | 1 | 3 | 3 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [André](assets/lutadores/andre/) | 1 | 1 | 3 | 3 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [Jhonny](assets/lutadores/jhonny/) | 1 | 1 | 3 | 3 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [Luca](assets/lutadores/luca/) | 1 | 1 | 5 | 3 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [José](assets/lutadores/jose/) | 1 | 1 | 6 | 2 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 1 | 1 / 1 / 1 / 1 |
| [José transformado](assets/lutadores/jose/) | 1 | 1 | 6 | 2 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 1 | 1 / 1 / 1 / 1 |
| [Karen](assets/lutadores/karen/) | 1 | 1 | 6 | 2 | 0 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |
| [Lya](assets/lutadores/lya/) | 1 | 1 | 6 | 3 | 6 | 1 / 1 | 1 / 1 / 1 | 3 | 1 / 1 | 3 | 1 / 1 / 1 / 1 |

O dash conta apenas recortes exclusivos da rolagem. Zero indica uso da pose comum. A coluna de dor segue a prioridade de `hurtPose` sobre `hurt.frames`. Cada estado de resultado tem sua própria coluna dentro do grupo, mesmo quando dois deles usam o mesmo desenho.

## Pontos para revisar

- **Thiago** — caminhada 3/6.
- **João** — dash 0/6, caminhada 3/6.
- **Felipe** — dash 0/6, caminhada 4/6.
- **Junior** — dash 0/6, caminhada 3/6.
- **Bruno** — dash 0/6, caminhada 3/6.
- **Mattew “Hi”** — dash 0/6, caminhada 3/6.
- **Nicolas** — dash 0/6, caminhada 3/6.
- **André** — dash 0/6, caminhada 3/6.
- **Jhonny** — dash 0/6, caminhada 3/6.
- **Luca** — dash 0/6, caminhada 5/6.
- **José** — dash 0/6, dor 1/3, pulo 2/3, chão e derrota iguais.
- **José transformado** — dash 0/6, dor 1/3, pulo 2/3, chão e derrota iguais.
- **Karen** — dash 0/6, pulo 2/3, chão e derrota iguais.

## Habilidades a conferir em jogo

| Lutador | Poder | Especial |
|---|---|---|
| Thiago | Barrigada de Arranque | Barrigada Sísmica |
| João | Fumaça de Cigarro | Revolução Comunista |
| Felipe | Acorde de Ataque | Jato do Gato |
| Junior | Brilho da Careca | Sessão de Narguilé |
| Bruno | Fralda Voadora | Já Vou, Isabela! |
| Mattew “Hi” | Toma Espelho | Salva da Caravela |
| Nicolas | Arremesso | Rajada de Ar |
| André | Questão de Ordem | Energético |
| Jhonny | Meia-Lua | Sequência da Roda |
| Luca | Pato de Borracha | Olha pro Céu! |
| José | Barra Longa | Sobrecarga |
| Karen | Neblina | Maré de Fumaça |
| Lya | Leque de Tarô | Tridente de Exu |
