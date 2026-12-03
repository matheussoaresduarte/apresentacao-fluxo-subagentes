# Contrato — conflito de horário (A) e agenda do dia (B)

| Arquivo | Trecho | Dono | O outro |
|---|---|---|---|
| src/erros.js | classe `ErroConflito` (409) | dev-a | só usa |
| src/services/reservas.service.js | seção "Criação e validações" (`validarConflito`, `criarReserva`) | dev-a | não edita |
| src/services/reservas.service.js | seção "Consultas" (agenda do dia) | dev-b | não edita |
| src/services/reservas.service.js | linha `module.exports` | dev-b (inclui `criarReserva`, `listarReservas` e a função nova) | dev-a não precisa mexer |
| src/routes/api.routes.js | rota nova da agenda | dev-b | dev-a não edita (rota POST fica como está) |
| public/app.js | tratamento do erro 409 no submit | dev-a (só se precisar; hoje `#mensagem` já mostra `erro.message`) | dev-b não edita |
| public/index.html, public/style.css | bloco da agenda | dev-b | dev-a só avisa se precisar de algo |

## Funções compartilhadas
- Nenhuma. Cada parte filtra `store.ler().reservas` por sala + data (`inicio.slice(0, 10)`) no próprio trecho.
  Se o analista definir regra de sobreposição que a agenda também use, dev-a exporta `haSobreposicao(a, b)`; por ora não.

## Arquivos só de um dev
- dev-a: tests/conflito.test.js
- dev-b: tests/agenda.test.js, public/agenda.js
