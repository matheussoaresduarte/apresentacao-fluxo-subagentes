# Especificação — Conflito de horário e agenda do dia

## 1. Objetivo
Impedir que a mesma sala seja reservada duas vezes no mesmo horário e mostrar a agenda do dia de cada sala,
para a pessoa escolher um horário livre antes de reservar.

## 2. Partes independentes

### Parte A — Bloquear conflito (dev-a)
Entrega: `criarReserva` recusa reserva que se sobrepõe a outra da mesma sala.
Toca: `src/services/reservas.service.js` (seção "Criação e validações"), `src/erros.js` (novo `ErroConflito`, status 409), `tests/`.
Regra de sobreposição: duas reservas da mesma sala conflitam quando `inicioNovo < fimExistente` e `fimNovo > inicioExistente` (comparação de texto, ver `backend.md`).

- **A1** Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12, quando alguém reserva a Guaíba das 09:30 às 10:30 no mesmo dia, então o sistema responde 409 e não grava a reserva.
- **A2** Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12, quando alguém reserva a Guaíba das 10:00 às 11:00 (ou das 08:00 às 09:00), então a reserva é criada (encostar fim = início não é conflito).
- **A3** Dado a Sala Guaíba reservada das 09:00 às 10:00 em 10/12, quando alguém reserva outra sala das 09:00 às 10:00, então a reserva é criada.
- **A4** Dado o conflito de A1, quando o sistema recusa, então a mensagem informa a sala e o horário ocupado e diz o que fazer, ex.: "Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário ou outra sala." (texto final)

### Parte B — Agenda do dia por sala (dev-b)
Entrega: consulta da agenda e tela com seletor de sala + data.
Toca: `src/services/reservas.service.js` (seção "Consultas"), `src/routes/api.routes.js`, `public/*`, `tests/`.
Contrato sugerido: `GET /api/salas/:id/agenda?data=AAAA-MM-DD` → 200 com lista de reservas da sala naquele dia, ordenada por `inicio`; 404 sala inexistente; 400 data ausente/inválida.

- **B1** Dado a Guaíba com reservas às 14:00 e às 09:00 em 10/12 e uma reserva em 11/12, quando se consulta a agenda da Guaíba de 10/12, então a lista traz só as de 10/12, ordenada: 09:00 antes de 14:00.
- **B2** Dado uma sala sem reservas em 10/12, quando se consulta a agenda desse dia, então a tela mostra "Nenhuma reserva neste dia — a sala está livre o dia todo." (API devolve lista vazia, 200).
- **B3** Dado a tela de reserva, quando a pessoa escolhe sala e data, então vê a agenda daquele dia (horário, título, responsável) antes de preencher início e fim.

## 3. Pontos de contato
- `src/services/reservas.service.js`: A mexe em "Criação e validações", B em "Consultas". Pedir `EDITANDO`/`ok` antes de editar.
- `src/erros.js`: só A edita. `src/routes/api.routes.js`: só B edita (A não precisa de rota nova; o 409 vem do handler).
- `public/` (formulário de reserva): B é dona; o 409 de A precisa aparecer na tela. B exibe `erro.message` da resposta; combinar com A o formato do corpo do erro.
- Reaproveitar a mesma regra de "reservas da sala no dia" se fizer sentido (contrato de arquivo entre os devs).

## 4. Decisões do team-lead (resolvidas)
1. Reserva no passado continua **permitida** (fora do pedido).
2. A agenda abre em **hoje** (data local, não UTC).
3. Clicar num horário livre **não** preenche o formulário.
4. Reserva idêntica (mesma sala, início e fim) **é conflito**.

## 5. Janelas livres (decidido pelo team-lead)
- "Livre: HH:MM–HH:MM" aparece só **entre** reservas do dia, sem "antes da primeira" nem "depois da última": o contexto não define horário de funcionamento. Fica como pendência no PR.

## 6. Pendências para o PR
- Reserva no passado é permitida; o humano pode querer bloquear (regra nova de negócio, não pedida).
- Expediente das salas indefinido: janela livre só entre reservas do dia (ver seção 5).
- Clicar na janela livre não preenche o formulário: melhoria futura.
- `criarReserva` aceita datas impossíveis como `2026-13-45T09:00` (anterior a esta entrega; só o formato é validado).
- Verificar o formulário em 360px de largura.
