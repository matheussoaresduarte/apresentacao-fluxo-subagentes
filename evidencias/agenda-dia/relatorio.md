# Evidências — Parte B (agenda do dia)
ANTES: main @ f51c2d8 (porta 3002) · DEPOIS: feat/conflito-e-agenda-de-salas @ 3d2807e (porta 3001)
Vídeos: [antes](../antes/video.webm) · [depois](depois/video.webm)

| Passo | Antes | Depois | Resultado |
|---|---|---|---|
| Escolher Guaíba + amanhã | ![](../antes/b1-agenda.png) | ![](depois/b1-agenda.png) | OK: antes não havia agenda; agora lista ordenada e "Livre: 11:00–15:00" |
| Texto digitado como HTML (Sala Sinos) | — | ![](depois/b2-escape-html.png) | OK: aparece como texto, não executa |
| Sala sem reservas (Aquário) | — | ![](depois/b3-dia-livre.png) | OK: "Nenhuma reserva neste dia — a sala está livre o dia todo." |

Critérios: B1 OK · B2 OK · B3 OK
Borda (API): sem data, "abc", 2026-13-45 e 2026-02-30 -> 400; sala 99 e "abc" -> 404; sala sem reservas -> 200 [].
npm test: 21/21.
Achado já corrigido: data inexistente (2026-13-45) dava 200 [] — dev-b corrigiu em 15ddfe4/65ae5cd; reteste OK.
Problemas abertos: nenhum.
