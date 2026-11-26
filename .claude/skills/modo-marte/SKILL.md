---
name: modo-marte
description: Palavra-chave "modo marte" do projeto Academia Marte. Use quando o usuário digitar /modo-marte ou escrever "modo marte" na mensagem. Roda, em ordem, as skills caveman, frontend-design, ui-ux-pro-max, blueprint-studio:style-gym e blueprint-studio:asset-generator para a tarefa de design pedida.
---

# Modo Marte

Pacote de design da Academia Marte. A tarefa é o texto que o usuário escreveu junto com a palavra-chave.

0. Chame a skill `caveman` primeiro (respostas curtas durante toda a tarefa).
1. Chame a skill `frontend-design:frontend-design` com a tarefa como argumento.
2. Chame a skill `ui-ux-pro-max` com a tarefa como argumento.
3. Chame a skill `blueprint-studio:style-gym` com a tarefa como argumento.
4. Chame a skill `blueprint-studio:asset-generator` com a tarefa como argumento.

Depois faça a tarefa seguindo as quatro skills e o `CLAUDE.md` do projeto: marca escura (preto, grafite e vermelho), Bebas Neue e Inter, cores só por variáveis de `css/tokens.css`, tudo em português.

- Se uma skill não puder rodar (o Blueprint Studio pede autorização em `/mcp`; a busca do ui-ux-pro-max precisa de Python), siga com as outras e avise numa linha qual faltou.
- Sem tarefa junto da palavra-chave: pergunte numa linha o que é para fazer.
- Resposta final curta, no estilo caveman: 1 a 3 linhas com o que mudou e o que falta.
