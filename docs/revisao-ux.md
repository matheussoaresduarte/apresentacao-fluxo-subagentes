# Revisão de UX — conflito de horário e agenda do dia

Revisado em: `public/` (branch da funcionalidade), agenda em 0c00853 e ajustes posteriores do dev-b; conflito em f364543 e 89e1b7e.

**Situação: liberado para PR.** Nenhum ajuste necessário pendente.

## Está bom
- Conflito (Parte A): "Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário ou outra sala." aparece em `#mensagem` com classe `erro`, e o formulário não é limpo.
- Agenda: estados vazio, carregando e data não escolhida com os textos combinados; erro de carregamento em `#mensagem` com classe `erro`.
- Janela livre só entre duas reservas do dia, sem expediente inventado.
- Item ocupado no formato "HH:MM–HH:MM · Título · Responsável".
- Escape com `escapar()` em título, responsável e nome da sala.
- Horários em 24h, datas `DD/MM/AAAA`, ordem cronológica.
- Agenda atualiza após reserva criada.

## Pendências (não bloqueiam)
- Clicar numa janela livre para preencher início e fim do formulário (decisão 3 da spec).
- Em erro de carregamento a lista da agenda fica vazia, sem texto. Aceitável, porque a mensagem está em `#mensagem`.
- Formulário em 360px: `.linha` com três colunas de `input type="time"` pode estourar. Verificar visualmente no QA.
