// agenda.js
// Agenda do dia por sala: a pessoa escolhe sala e data e vê os horários já ocupados.
// Usa escapar() e api() definidas em app.js (este arquivo é incluído depois dele).

const elAgendaSala = document.getElementById('agenda-sala');
const elAgendaData = document.getElementById('agenda-data');
const elAgendaLista = document.getElementById('agenda-lista');

// Expediente usado só para mostrar as janelas livres (decisão da UX: pessoa escolhe sem tentar e errar).
const INICIO_EXPEDIENTE = '08:00';
const FIM_EXPEDIENTE = '18:00';

// Monta os itens da agenda em ordem: reservas e as janelas livres entre elas.
function montarItensDaAgenda(reservas) {
  const itens = [];
  let cursor = INICIO_EXPEDIENTE;
  reservas.forEach((r) => {
    const inicio = r.inicio.slice(11);
    if (inicio > cursor) itens.push({ livre: true, inicio: cursor, fim: inicio });
    itens.push({ livre: false, reserva: r });
    const fim = r.fim.slice(11);
    if (fim > cursor) cursor = fim;
  });
  if (cursor < FIM_EXPEDIENTE) itens.push({ livre: true, inicio: cursor, fim: FIM_EXPEDIENTE });
  return itens;
}

function renderizarAgenda(reservas) {
  if (reservas.length === 0) {
    elAgendaLista.innerHTML =
      '<li class="vazio">Nenhuma reserva neste dia — a sala está livre o dia todo.</li>';
    return;
  }
  elAgendaLista.innerHTML = montarItensDaAgenda(reservas)
    .map((item) => {
      if (item.livre) {
        return `<li class="horario-livre">Livre: ${item.inicio}–${item.fim}</li>`;
      }
      const r = item.reserva;
      return `
      <li class="horario-ocupado">
        <strong>${escapar(r.inicio.slice(11))}–${escapar(r.fim.slice(11))}</strong>
        ${escapar(r.titulo)} <span class="responsavel">(${escapar(r.responsavel)})</span>
      </li>`;
    })
    .join('');
}

async function carregarAgenda() {
  const salaId = elAgendaSala.value;
  const data = elAgendaData.value;
  if (!salaId || !data) {
    elAgendaLista.innerHTML = '<li class="vazio">Escolha uma sala e uma data para ver a agenda.</li>';
    return;
  }
  try {
    renderizarAgenda(await api(`/api/salas/${salaId}/agenda?data=${data}`));
  } catch (erro) {
    elMensagem.textContent = erro.message;
    elMensagem.className = 'erro';
  }
}

// Preenche o seletor de salas e abre na data de hoje.
async function iniciarAgenda() {
  const salasDaAgenda = await api('/api/salas');
  elAgendaSala.innerHTML = salasDaAgenda
    .map((s) => `<option value="${s.id}">${escapar(s.nome)}</option>`)
    .join('');
  const hoje = new Date();
  const mes = String(hoje.getMonth() + 1).padStart(2, '0');
  const dia = String(hoje.getDate()).padStart(2, '0');
  elAgendaData.value = `${hoje.getFullYear()}-${mes}-${dia}`;
  carregarAgenda();
}

elAgendaSala.addEventListener('change', carregarAgenda);
elAgendaData.addEventListener('change', carregarAgenda);
// Depois de reservar, a agenda mostra o novo horário (o submit do app.js roda antes deste).
elForm.addEventListener('submit', () => setTimeout(carregarAgenda, 300));

iniciarAgenda();
