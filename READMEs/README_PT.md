[English](../README.md) | [简体中文](README_CN.md) | [日本語](README_JA.md) | [Español](README_ES.md) | [Français](README_FR.md) | [Deutsch](README_DE.md) | [Русский](README_RU.md) | Português

> [!WARNING]
> **Este plugin não é mais mantido.** O DeepSeek Harness 0.4.0-rc.1 passou a suportar nativamente o envio imediato de mensagens em fila, então a injeção de informações adicionais deste plugin agora é integrada. Atualize o DSH e desinstale este plugin. O repositório continua disponível para referência, e a manutenção pode ser retomada se o recurso nativo se mostrar insuficiente.

# Solicitação de adição imediata

Quando o DeepSeek Harness está executando uma ferramenta e o usuário envia mensagens que entram na fila de espera, a fila permanece intacta. Clique no botão de avião de papel de uma mensagem na fila (Steer / enviar imediatamente) para movê-la para a lista de envio da próxima etapa. O plugin combina as mensagens selecionadas em uma injeção de contexto «Informações adicionadas», na ordem dos cliques. As mensagens não clicadas permanecem na fila de espera para o próximo turno.

![Pré-visualização em português da linha de injeção de contexto](../docs/preview.pt.png)

## Instalação

Instale pelo npm:

```sh
npm install dsh-append-instant-request
dsh plugin add dsh-append-instant-request
```

Ou diretamente do GitHub:

```sh
dsh plugin add github:sqxy090123/dsh-append-instant-request
```

Na página **Plugins** do DSH, escolha **Adicionar plugin** e aponte para o diretório deste repositório. O diretório `dist/` também contém o pacote gerado por `npm pack`.

## Comportamento

- Durante a execução de ferramentas, a fila `next-turn` não é consumida automaticamente; todas as mensagens permanecem na fila por padrão.
- Clicar no botão de avião de papel de uma mensagem na fila a move para a lista de envio da próxima etapa. Vários cliques são ordenados pela ordem dos cliques.
- Antes da próxima solicitação ao modelo, apenas as mensagens de usuário selecionadas são combinadas em uma mensagem de contexto cuja fonte é «Informações adicionadas».
- A mensagem injetada aparece como uma linha «Injeção de contexto». Ao expandi-la, vê-se a entrada original, numerada e separada por quebras de linha.
- O texto da injeção para o modelo permanece em inglês. O título, o rótulo da fonte e o resumo seguem o idioma da interface do DSH: inglês, chinês simplificado, japonês, espanhol, francês, alemão, russo e português.
- As mensagens não clicadas não são movidas nem excluídas; seguem o comportamento normal da fila do DSH para o próximo turno.
- Se a etapa das mensagens selecionadas for rejeitada ou cancelada, o mecanismo de retorno claim do DSH devolve as mensagens à fila de espera.
- Nenhum botão separado é adicionado à linha da fila; o botão existente de avião de papel (ação interna `steer`) é reutilizado como «enviar imediatamente».

## Limitações conhecidas

- A combinação em «Informações adicionadas» aplica-se apenas aos turnos do modelo que chamam ferramentas. Clicar em «enviar imediatamente» durante uma resposta de texto comum mantém o comportamento Steer normal do DSH.
- Requer o comportamento do DSH `0.4.0-alpha.2` para `agent/pre-step`, `agent/turn-stopping` e `session/event`.

## Licença

MIT
