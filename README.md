# Poeira e Pólvora

Jogo de tiro de velho oeste para o navegador do celular, com placar geral guardado em uma planilha do Google.

- `index.html`: o jogo inteiro.
- `config.js`: endereço do placar.
- `planilha/Codigo.gs`: código do placar, para colar no Apps Script da planilha.

## Ligar o placar

1. Crie uma planilha em <https://sheets.new>.
2. No menu, abra **Extensões > Apps Script**.
3. Apague o que estiver lá, cole todo o conteúdo de `planilha/Codigo.gs` e salve.
4. Clique em **Implantar > Nova implantação** e escolha o tipo **App da Web**.
5. Em **Executar como**, escolha **Eu**. Em **Quem pode acessar**, escolha **Qualquer pessoa**.
6. Clique em **Implantar** e autorize o acesso. Se o Google avisar que o app não foi verificado, é porque o script é seu e não passou por revisão: abra **Avançado** e siga em frente.
7. Copie a URL do app da Web, que termina em `/exec`, e cole em `config.js`.

A aba **Placar** é criada sozinha no primeiro acesso. Para tirar alguém do ranking, exclua a linha inteira da pessoa, sem deixar linha vazia no meio.

Se mudar o código depois, use **Implantar > Gerenciar implantações > Editar > Nova versão**, para manter a mesma URL.

## Publicar o jogo

No repositório, abra **Settings > Pages**, escolha **Deploy from a branch**, a branch `main` e a pasta `/ (root)`.

## Limites

As pontuações são calculadas no celular de quem joga. O script recusa valores absurdos, mas não impede uma trapaça caprichada.
