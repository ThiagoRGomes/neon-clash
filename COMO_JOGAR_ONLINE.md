# Duelo online por streaming

1. Abram o [Neon Clash](https://neon-clash-hl19.onrender.com/) e escolham **Duelo → Duelo online**. Cada pessoa escolhe seu lutador.
2. Quem vai hospedar escolhe o cenário e clica em **Criar sala**. Envie ao amigo o código de seis caracteres.
3. O convidado digita o código e clica em **Entrar na sala**. Cada pessoa usa seu teclado ou controle com o mapeamento de P1. O convidado comanda o segundo lutador.
4. Deixe a aba do anfitrião visível durante a luta. Use **Som** para ouvir os efeitos. Os rounds avançam automaticamente. Os dois confirmam a revanche. Sair encerra a sala.

## Como funciona

O navegador do anfitrião executa a física, as colisões, os rounds e a pontuação. WebRTC transmite o canvas e os efeitos de áudio ao convidado. Um canal de dados leva os comandos ao anfitrião e envia os indicadores do HUD ao convidado. A captura inclui apenas o jogo. A latência percebida pelo convidado depende da rota entre os jogadores, do upload do anfitrião e da codificação e decodificação do vídeo.

## Hospedar

Com Node.js e npm instalados, rode `npm ci` e `npm start`. Abra `http://localhost:8080` para testes locais. Para acesso público, sirva por HTTPS e permita o upgrade para WebSocket em `/signal`. Use uma instância do servidor para manter as salas em memória. O processo aceita `PORT` e `HOST`.

Por padrão a negociação usa STUN e tenta uma rota direta. Para redes que bloqueiam essa rota, configure um serviço TURN compatível com credenciais temporárias por HMAC (por exemplo, coturn com `use-auth-secret`). Defina no ambiente do servidor:

- `TURN_URLS` com os endereços do seu relay separados por vírgula, por exemplo `turn:relay.example.org:3478,turns:relay.example.org:5349?transport=tcp`.
- `TURN_SECRET` com o segredo compartilhado configurado no relay. Cada navegador recebe uma credencial temporária de duas horas. Guarde o segredo apenas no servidor.

Execute `npm test` para verificar a simulação local e o protocolo das salas.
