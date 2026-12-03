// agenda.test.js
// Testes da agenda do dia por sala (Parte B). Banco limpo em arquivo temporário a cada teste.

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

// O banco precisa apontar para o arquivo temporário ANTES de carregar o app.
process.env.DB_PATH = path.join(os.tmpdir(), `agenda-teste-${process.pid}.json`);

const app = require('../src/server');
const store = require('../src/store');

let servidor;
let base;

before(async () => {
  servidor = app.listen(0);
  await new Promise((resolve) => servidor.once('listening', resolve));
  base = `http://127.0.0.1:${servidor.address().port}/api`;
});

after(() => servidor.close());

beforeEach(() => store.resetar());

// Grava reservas direto no banco: a agenda não depende da validação de conflito (Parte A).
function gravarReservas(reservas) {
  const db = store.ler();
  reservas.forEach((r, indice) => db.reservas.push({ id: indice + 1, titulo: 'Reunião', responsavel: 'Ana', ...r }));
  store.salvar(db);
}

function consultarAgenda(salaId, data) {
  return fetch(`${base}/salas/${salaId}/agenda${data === undefined ? '' : `?data=${data}`}`);
}

test('[Parte B, critério B1] dado reservas da sala no dia quando consulta a agenda então lista só as dela, ordenadas por início', async () => {
  gravarReservas([
    { salaId: 1, titulo: 'Tarde', inicio: '2026-12-10T14:00', fim: '2026-12-10T15:00' },
    { salaId: 1, titulo: 'Manhã', inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' },
    { salaId: 2, titulo: 'Outra sala', inicio: '2026-12-10T09:00', fim: '2026-12-10T10:00' },
    { salaId: 1, titulo: 'Outro dia', inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00' }
  ]);

  const resposta = await consultarAgenda(1, '2026-12-10');
  const agenda = await resposta.json();

  assert.equal(resposta.status, 200);
  assert.deepEqual(agenda.map((r) => r.titulo), ['Manhã', 'Tarde']);
});

test('[Parte B, critério B2] dado dia sem reservas quando consulta a agenda então devolve lista vazia', async () => {
  const resposta = await consultarAgenda(1, '2026-12-10');
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), []);
});

test('[Parte B, contrato da API] dado sala inexistente quando consulta a agenda então responde 404 com mensagem', async () => {
  const resposta = await consultarAgenda(99, '2026-12-10');
  const corpo = await resposta.json();
  assert.equal(resposta.status, 404);
  assert.match(corpo.erro, /Sala 99 não encontrada/);
});

test('[Parte B, contrato da API] dado data ausente quando consulta a agenda então responde 400 pedindo a data', async () => {
  const resposta = await consultarAgenda(1);
  const corpo = await resposta.json();
  assert.equal(resposta.status, 400);
  assert.match(corpo.erro, /data/i);
});

test('[Parte B, contrato da API] dado data em formato inválido quando consulta a agenda então responde 400', async () => {
  const resposta = await consultarAgenda(1, '10/12/2026');
  assert.equal(resposta.status, 400);
});

test('[Parte B, contrato da API] dado data que não existe no calendário quando consulta a agenda então responde 400', async () => {
  const resposta = await consultarAgenda(1, '2026-13-45');
  const corpo = await resposta.json();
  assert.equal(resposta.status, 400);
  assert.match(corpo.erro, /AAAA-MM-DD/);
});
