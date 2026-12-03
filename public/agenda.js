// agenda.js
// Agenda do dia por sala: a pessoa escolhe sala e data e vê os horários já ocupados.
// Usa escapar() e api() definidas em app.js (este arquivo é incluído depois dele).

const elAgendaSala = document.getElementById('agenda-sala');
const elAgendaData = document.getElementById('agenda-data');
const elAgendaLista = document.getElementById('agenda-lista');

// Monta os itens da agenda em ordem: reservas e as janelas livres ENTRE elas.
// Regra: sem horário de funcionamento definido, não há "livre" antes da primeira nem depois da última
// (ver docs/especificacao.md, seção 5).
function montarItensDaAgenda(reservas) {
  const itens = [];
  let fimAnterior = null;
  reservas.forEach((r) => {
    const inicio = r.inicio.slice(11);
    if (fimAnterior !== null && inicio > fimAnterior) {
      itens.push({ livre: true, inicio: fimAnterior, fim: inicio });
    }
    itens.push({ livre: false, reserva: r });
    const fim = r.fim.slice(11);
    if (fimAnterior === null || fim > fimAnterior) fimAnterior = fim;
  });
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
      const horario = `${r.inicio.slice(11)}–${r.fim.slice(11)}`;
      return `<li class="horario-ocupado">${escapar(horario)} · ${escapar(r.titulo)} · ${escapar(r.responsavel)}</li>`;
    })
    .join('');
}

async function carregarAgenda() {
  const salaId = elAgendaSala.value;
  const data = elAgendaData.value;
  if (!salaId || !data) {
    elAgendaLista.innerHTML = '<li class="vazio">Escolha uma data para ver a agenda.</li>';
    return;
  }
  elAgendaLista.innerHTML = '<li class="vazio">Carregando agenda...</li>';
  try {
    renderizarAgenda(await api(`/api/salas/${salaId}/agenda?data=${data}`));
  } catch (erro) {
    elAgendaLista.innerHTML = '';
    elMensagem.textContent = 'Não foi possível carregar a agenda. Tente de novo ou recarregue a página.';
    elMensagem.className = 'erro';
  }
}

// Preenche o seletor de salas e abre na data de hoje (data local, não UTC).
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
// Depois de reservar, a agenda mostra o novo horário: o app.js avisa o sucesso em #mensagem,
// e só então a reserva já está gravada.
new MutationObserver(() => {
  if (elMensagem.className === 'ok') carregarAgenda();
}).observe(elMensagem, { childList: true, characterData: true, subtree: true });

iniciarAgenda();
