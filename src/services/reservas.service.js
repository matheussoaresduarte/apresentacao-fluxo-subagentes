// reservas.service.js
// Regras de negócio das reservas.
//
// ATENÇÃO (para a demo): este é o arquivo que a funcionalidade nova vai disputar.
// - Uma parte do time vai adicionar a validação de conflito de horário (seção "Criação e validações").
// - Outra parte vai adicionar a consulta de agenda do dia por sala (seção "Consultas").
// Hoje o sistema NÃO impede duas reservas no mesmo horário — esse é o "bug" que o pedido resolve.

const store = require('../store');
const { ErroConflito, ErroValidacao } = require('../erros');
const { buscarSala } = require('./salas.service');

// Formato aceito para início/fim: "AAAA-MM-DDTHH:MM" (horário local, sem fuso).
const FORMATO_DATA_HORA = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;
// Formato de data sozinha: "AAAA-MM-DD".
const FORMATO_DATA = /^\d{4}-\d{2}-\d{2}$/;

// ─────────────────────────────────────────────
// Consultas
// ─────────────────────────────────────────────

// Lista todas as reservas, ordenadas pelo horário de início.
function listarReservas() {
  return store
    .ler()
    .reservas.slice()
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
}

// Diz se o texto é uma data real AAAA-MM-DD (recusa 2026-13-45, que passa no formato mas não existe).
function ehDataValida(data) {
  if (!FORMATO_DATA.test(data || '')) return false;
  const [ano, mes, dia] = data.split('-').map(Number);
  const normalizada = new Date(Date.UTC(ano, mes - 1, dia));
  return normalizada.getUTCMonth() === mes - 1 && normalizada.getUTCDate() === dia;
}

// Lista as reservas de uma sala em um dia (AAAA-MM-DD), ordenadas por início.
// Regra: ver docs/especificacao.md, Parte B, critérios 1 e 2.
function listarAgendaDaSala({ salaId, data }) {
  if (!FORMATO_DATA.test(data || '')) {
    throw new ErroValidacao('Informe a data no formato AAAA-MM-DD para ver a agenda.');
  }
  const sala = buscarSala(salaId); // lança 404 se a sala não existe
  return listarReservas().filter((r) => r.salaId === sala.id && r.inicio.slice(0, 10) === data);
}

// ─────────────────────────────────────────────
// Criação e validações
// ─────────────────────────────────────────────

// Valida os campos básicos de uma nova reserva.
// Conflito com outras reservas é verificado à parte, em validarConflito.
function validarDadosBasicos({ salaId, titulo, responsavel, inicio, fim }) {
  if (!salaId) throw new ErroValidacao('Informe a sala.');
  if (!titulo || !titulo.trim()) throw new ErroValidacao('Informe o título da reunião.');
  if (!responsavel || !responsavel.trim()) throw new ErroValidacao('Informe o responsável.');

  if (!FORMATO_DATA_HORA.test(inicio || '') || !FORMATO_DATA_HORA.test(fim || '')) {
    throw new ErroValidacao('Início e fim devem estar no formato AAAA-MM-DDTHH:MM.');
  }
  if (inicio.slice(0, 10) !== fim.slice(0, 10)) {
    throw new ErroValidacao('A reserva deve começar e terminar no mesmo dia.');
  }
  if (fim <= inicio) {
    throw new ErroValidacao('O horário de fim deve ser depois do início.');
  }
}

// Recusa (409) a reserva que se sobrepõe a outra da mesma sala.
// Regra: ver docs/especificacao.md, Parte A — encostar (fim = início) não é conflito.
function validarConflito(sala, { inicio, fim }, reservas) {
  const reservaOcupada = reservas.find(
    (r) => r.salaId === sala.id && inicio < r.fim && fim > r.inicio
  );
  if (!reservaOcupada) return;

  throw new ErroConflito(
    `${sala.nome} já está reservada das ${reservaOcupada.inicio.slice(11)} ` +
      `às ${reservaOcupada.fim.slice(11)}. Escolha outro horário ou outra sala.`
  );
}

// Cria uma reserva e devolve o registro salvo.
function criarReserva(dados) {
  validarDadosBasicos(dados);
  const sala = buscarSala(dados.salaId); // lança 404 se a sala não existe

  const db = store.ler();
  validarConflito(sala, dados, db.reservas);
  const proximoId = db.reservas.reduce((max, r) => Math.max(max, r.id), 0) + 1;

  const reserva = {
    id: proximoId,
    salaId: sala.id,
    titulo: dados.titulo.trim(),
    responsavel: dados.responsavel.trim(),
    inicio: dados.inicio,
    fim: dados.fim
  };

  db.reservas.push(reserva);
  store.salvar(db);
  return reserva;
}

module.exports = { criarReserva, listarAgendaDaSala, listarReservas };
