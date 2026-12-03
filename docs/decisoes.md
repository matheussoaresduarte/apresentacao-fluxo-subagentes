# Registro de decisões

Uma linha por decisão. Formato: `- [quem] decisão — motivo`

- [analista] Horários que só encostam (fim = início) não conflitam; salas diferentes não conflitam — instrução do team-lead no pedido.
- [analista] Dúvidas 1–4 de docs/especificacao.md seguem com a recomendação (a) até o team-lead responder — não bloqueiam o dev.

- [ux] Conflito de reserva mostra "{nome} já está reservada das {HH:MM} às {HH:MM}. Escolha outro horário ou outra sala." em `#mensagem` (classe `erro`), sem limpar o formulário — diz o que fazer e preserva o que a pessoa digitou. Sem "A sala" para não repetir "Sala Guaíba".
- [ux] Agenda do dia fica numa seção acima de "Nova reserva", com janelas livres listadas como "Livre: HH:MM–HH:MM" — a pessoa escolhe o horário sem tentar e errar.

- [analista] Janelas livres da agenda só entre reservas do dia (sem inventar expediente) até o team-lead decidir — contexto não define horário de funcionamento.
- [team-lead] Reserva em data/hora passada continua permitida — fora do pedido; vira pendência no PR para o humano decidir.
- [team-lead] Janelas livres da agenda aparecem só entre reservas do dia (sem expediente fixo, que não está definido); expediente vira pendência no PR.
