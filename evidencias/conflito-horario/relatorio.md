# Evidências — Parte A (conflito de horário)
ANTES: main @ f51c2d8 (instância na porta 3002; a 3000 servia a pasta principal) · DEPOIS: feat/conflito-e-agenda-de-salas @ 3d2807e (porta 3001)
Vídeos: [antes](../antes/video.webm) · [depois](depois/video.webm)

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Reservar Guaíba 09:30–10:30 (sobre 09:00–10:00) | ![](../antes/a1-reserva-conflitante.png) | ![](depois/a1-reserva-conflitante.png) | formulário igual nos dois |
| Resultado | ![](../antes/a2-resultado.png) | ![](depois/a2-resultado.png) | OK: antes criava ("Reserva criada!"); agora 409 com mensagem clara e formulário preservado |

Critérios: A1 OK · A2 OK · A3 OK · A4 OK (texto: "Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário ou outra sala." — decisão da UX, sem o artigo "A" do exemplo da spec)
Borda (API): 08:30–11:30 engolindo -> 409; idêntica -> 409; encostar fim=início e início=fim -> 201; outra sala -> 201; outro dia -> 201; sala inexistente -> 404.
npm test: 21/21.
Problemas: nenhum.
