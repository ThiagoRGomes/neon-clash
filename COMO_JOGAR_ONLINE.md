# Duelo online com rollback

1. Abram o [Neon Clash](https://neon-clash-hl19.onrender.com/) e escolham **Duelo → ONLINE**.
2. Quem vai hospedar clica em **Criar sala**. Envie ao amigo o código de seis caracteres.
3. O convidado escolhe **Entrar em uma sala**, digita o código e clica em **Entrar**. Quando os dois estiverem na sala, cada um confirma seu próprio lutador. Depois das duas confirmações, o anfitrião escolhe o cenário e inicia a luta. Cada pessoa usa seu teclado ou controle com o mapeamento de P1. O convidado comanda o segundo lutador.
4. Mantenham as duas abas do jogo visíveis durante a luta. Use **Som** para ouvir os efeitos. Os rounds avançam automaticamente. Os dois confirmam a revanche. Sair encerra a sala.

## Como funciona

Cada navegador executa o combate a 60 passos por segundo, desenha os sprites e reproduz os sons. Os pares enviam comandos numerados por quadro em um canal WebRTC. Se um comando atrasa, o jogo prevê apenas as direções que estavam pressionadas. Quando o comando chega, o jogo corrige os quadros afetados. Acertos sonoros, pontuação e resultado são confirmados uma única vez. O poder de André alterna entre balança, protesto e Vade Mecum. Executar outro ataque reinicia a sequência.

A faixa abaixo da arena mostra o ping de ida e volta, os FPS locais e o total de quadros recalculados no round. Quando faltam mais de 12 quadros de comandos, a simulação aguarda o adversário.

## Hospedar

Com Node.js e npm instalados, rode `npm ci` e `npm start`. Abra `http://localhost:8080` para testes locais. Para acesso público, sirva por HTTPS e permita o upgrade para WebSocket em `/signal`. Use uma instância do servidor para manter as salas em memória. O processo aceita `PORT` e `HOST`.

Por padrão a negociação usa STUN e tenta uma rota direta. Para redes que bloqueiam essa rota, configure um serviço TURN compatível com credenciais temporárias por HMAC (por exemplo, coturn com `use-auth-secret`). Defina no ambiente do servidor:

- `TURN_URLS` com os endereços do seu relay separados por vírgula, por exemplo `turn:relay.example.org:3478,turns:relay.example.org:5349?transport=tcp`.
- `TURN_SECRET` com o segredo compartilhado configurado no relay. Cada navegador recebe uma credencial temporária de duas horas. Guarde o segredo apenas no servidor.

Execute `npm test` para verificar a simulação local e o protocolo das salas.
