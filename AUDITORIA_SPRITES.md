# Conferência das folhas após a limpeza

Revisei os PNGs de `assets/lutadores`. As cópias WebP, as prévias e o arquivo histórico fora do jogo não entram na contagem. O [inventário por ação](INVENTARIO_DE_SPRITES.md) mostra a meta comum e o que ainda falta desenhar.

Removi 59 poses antigas e três elementos auxiliares. A caminhada da Karen passou de quatro para seis desenhos. Os 445 recortes de PNG preservados produziram o mesmo hash de pixels antes e depois da reorganização.

Os números na última coluna representam poses por folha. O sinal + separa objetos e efeitos independentes. José inclui ambas as formas. Desenhos repetidos no tempo, espelhamentos e efeitos programados não aumentam a contagem.

| Lutador | Poses | Elementos | PNGs |
|---|---:|---:|---|
| Thiago | 38 | 0 | 01-base × 3 · 02-movimento × 6 · 02b-cambalhota × 6 · 03-golpes × 1 · 04-tecnicas × 2 · 05-defesa × 2 · 06-uppercut × 3 · 07-soco-aereo × 1 · 08-reacoes × 4 · 09-habilidades × 1 · 09b-arranque × 3 · 10b-salto × 3 · 15-dor × 3 |
| João | 29 | 1 | 01-base × 3 · 02-movimento × 6 · 03-golpes × 1 · 04-tecnicas × 2 · 05-defesa × 2 · 06-uppercut × 3 · 07-soco-aereo × 1 · 08-reacoes × 4 · 09-habilidades × 2+1 · 09c-poder-aereo × 1 · 10c-especial-aereo × 1 · 15-dor × 3 |
| Felipe | 30 | 1 | 01-base × 3 · 02-movimento × 3 · 02b-caminhada × 4 · 03-golpes × 1 · 04-tecnicas × 2 · 05-defesa × 2 · 06-uppercut × 3 · 07-soco-aereo × 1 · 08-reacoes × 4 · 09-habilidades × 2 · 09b-nota × 0+1 · 09c-poder-aereo × 1 · 10c-especial-aereo × 1 · 15-dor × 3 |
| Junior | 32 | 1 | 01-base × 3 · 02-movimento × 6 · 03-golpes × 1 · 04-tecnicas × 2 · 05-defesa × 2 · 06-uppercut × 3 · 07-soco-aereo × 1 · 08-reacoes × 4 · 09-habilidades × 2 · 09c-poder-aereo × 1 · 10a-sopro × 2+1 · 10c-tragada-aerea × 1 · 10d-sopro-aereo × 1 · 15-dor × 3 |
| Bruno | 32 | 1 | 01-base × 3 · 02-movimento × 6 · 03-golpes × 1 · 04-tecnicas × 2 · 05-defesa × 2 · 06-uppercut × 3 · 07-soco-aereo × 1 · 08-reacoes × 4 · 09-habilidades × 2+1 · 09c-poder-aereo × 1 · 10a-corrida × 3 · 10b-freada × 1 · 15-dor × 3 |
| Mattew “Hi” | 29 | 2 | 01-base × 3 · 02-movimento × 6 · 03-golpes × 1 · 04-tecnicas × 2 · 05-defesa × 2 · 06-uppercut × 3 · 07-soco-aereo × 1 · 08-reacoes × 4 · 09-habilidades × 2+1 · 09b-espelho × 0+1 · 09c-poder-aereo × 1 · 10c-especial-aereo × 1 · 15-dor × 3 |
| Nicolas | 29 | 1 | 01-base × 3 · 02-movimento × 6 · 03-golpes × 1 · 04-tecnicas × 2 · 05-defesa × 2 · 06-uppercut × 3 · 07-soco-aereo × 1 · 08-reacoes × 4 · 09-habilidades × 1+1 · 09c-poder-aereo × 1 · 10-especial × 1 · 10c-especial-aereo × 1 · 15-dor × 3 |
| André | 41 | 0 | 01-base × 3 · 02-movimento × 6 · 03-golpes × 3 · 05-defesa × 2 · 06-uppercut × 3 · 07-soco-aereo × 1 · 08-reacoes × 4 · 09-habilidades × 1 · 11-livro-balanca × 6 · 12-poderes-aereos-e-protesto × 9 · 15-dor × 3 |
| Jhonny | 38 | 0 | 01-base × 3 · 02-movimento × 6 · 03-golpes × 3 · 05-defesa × 2 · 06-uppercut × 3 · 07-soco-aereo × 1 · 08-reacoes × 4 · 09-habilidades × 1 · 11-meia-lua-rajada × 3 · 13-meia-lua-chao-e-ar × 6 · 14-chute-aereo × 3 · 15-dor × 3 |
| Luca | 35 | 1 | arremesso × 4 · ataques × 8 · base-caminhada × 6 · chamado × 4 · dor × 3 · patinho × 0+1 · pulo-agachado-defesa × 6 · queda-e-resultado × 4 |
| José | 75 | 0 | 01-lutador × 10 · 02-transformado × 10 · 03-tecnicas × 6 · 04-tecnicas-transformado × 6 · 05-conjuracao × 3 · 06-caminhada × 6 · 07-caminhada-transformado × 6 · 08-barra × 6 · 09-barra-transformado × 6 · 10-barra-aerea × 6 · 11-barra-aerea-transformado × 6 · 12-defesa × 4 |
| Karen | 35 | 0 | 01-lutador × 7 · 02-caminhada × 6 · 03-tecnicas × 6 · 04-pulo × 2 · 05-conjuracao × 3 · 06-pod-aereo × 6 · 07-defesa × 2 · 08-dor × 3 |
| **Total** | **443** | **8** | 143 folhas |

## Verificação

Execute `node scripts/auditar-recortes.cjs` para comparar com esta fotografia da versão local. O script simula combates e registra os recortes do renderizador, incluindo ataques no ar, variações dos poderes e as duas formas de José. A amostragem deve ser combinada com revisão visual e leitura do código antes de excluir novas artes.

Os arquivos de Jhonny de impulso e mergulho e de José de defesa transformada foram removidos por inteiro. A defesa transformada está na folha 12. Os demais desenhos obsoletos foram retirados de folhas compartilhadas. A escala das técnicas agora é independente dos antigos desenhos de uppercut.
