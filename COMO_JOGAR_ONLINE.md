# Jogar pela rede

A seleção oferece treino contra CPU, torre solo, versus local e duelo por sala. A torre sorteia os outros seis lutadores. Cada andar é uma melhor de três rounds. A CPU decide mais rápido a cada vitória.

## Iniciar o servidor

Com Node.js 20 ou superior, execute na pasta do jogo:

```sh
npm ci
node server.cjs
```

Abra `http://localhost:8080` nesse computador. Em outro aparelho na mesma rede, abra o endereço IP local do computador servidor com a porta 8080. Os modos de teclado local também funcionam abrindo `index.html` diretamente.

## Entrar em um duelo

1. Cada jogador abre o jogo pelo endereço do mesmo servidor, escolhe **2 jogadores · Online** e seleciona seu lutador.
2. Um jogador cria a sala e passa o código de seis caracteres ao amigo.
3. O amigo digita o código e escolhe **Entrar na sala**. Ambos usam WASD e os golpes de P1 no próprio teclado.
4. O servidor controla a física, o timer, o K.O. e o placar. Os rounds avançam automaticamente. Para uma revanche, os dois confirmam. **Sair da sala** encerra o duelo para ambos.

## Publicação futura

A hospedagem deve executar `node server.cjs` em um processo persistente e aceitar conexões HTTP de longa duração (Server-Sent Events). Os arquivos do jogo e as salas são servidos pela mesma origem. O servidor aceita a porta fornecida em `PORT` e, opcionalmente, a interface em `HOST`. Para uma URL pública, use HTTPS pelo serviço de hospedagem e desative buffering do fluxo `/events` no proxy. As salas ficam na memória de uma única instância. Reiniciar o processo encerra as partidas em andamento.

## Verificação

Execute `node --test` na pasta do jogo. O teste de rede inicia um servidor temporário em loopback e conecta dois clientes independentes.
