// conflito.test.js
// Parte A: reserva não pode se sobrepor a outra da mesma sala (docs/especificacao.md).

const { test, beforeEach, before, after } = require('node:test');
const assert = require('node:assert/strict');
const os = require('os');
const path = require('path');

// O banco precisa apontar para o arquivo temporário ANTES de carregar o app.
process.env.DB_PATH = path.join(os.tmpdir(), `conflito-teste-${process.pid}.json`);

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

function reservar(dados) {
  return fetch(`${base}/reservas`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
}

async function listarReservas() {
  return (await fetch(`${base}/reservas`)).json();
}

// Reserva existente: Sala Guaíba, 10/12, 09:00 às 10:00.
const reservaExistente = {
  salaId: 1,
  titulo: 'Planning',
  responsavel: 'Luiz',
  inicio: '2026-12-10T09:00',
  fim: '2026-12-10T10:00'
};

function outraReserva(alteracoes) {
  return { ...reservaExistente, titulo: 'Outra reunião', ...alteracoes };
}

test('[Parte A, critério 1] dado sala ocupada 09:00-10:00 quando reserva 09:30-10:30 então responde 409 e não grava', async () => {
  await reservar(reservaExistente);

  const resposta = await reservar(outraReserva({ inicio: '2026-12-10T09:30', fim: '2026-12-10T10:30' }));
  const corpo = await resposta.json();

  assert.equal(resposta.status, 409);
  assert.match(corpo.erro, /Sala Guaíba/);
  assert.equal((await listarReservas()).length, 1);
});

test('[Parte A, critério 1] bloqueia reserva que termina no meio de outra na mesma sala', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar(outraReserva({ inicio: '2026-12-10T08:30', fim: '2026-12-10T09:30' }));
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 1] bloqueia reserva que contém outra na mesma sala', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar(outraReserva({ inicio: '2026-12-10T08:00', fim: '2026-12-10T11:00' }));
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 1] bloqueia reserva idêntica à existente', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar(outraReserva({}));
  assert.equal(resposta.status, 409);
});

test('[Parte A, critério 2] dado sala ocupada 09:00-10:00 quando reserva 10:00-11:00 então cria', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar(outraReserva({ inicio: '2026-12-10T10:00', fim: '2026-12-10T11:00' }));
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 2] dado sala ocupada 09:00-10:00 quando reserva 08:00-09:00 então cria', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar(outraReserva({ inicio: '2026-12-10T08:00', fim: '2026-12-10T09:00' }));
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 3] dado sala ocupada quando reserva outra sala no mesmo horário então cria', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar(outraReserva({ salaId: 2 }));
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 3] mesma faixa em outro dia não conflita', async () => {
  await reservar(reservaExistente);
  const resposta = await reservar(outraReserva({ inicio: '2026-12-11T09:00', fim: '2026-12-11T10:00' }));
  assert.equal(resposta.status, 201);
});

test('[Parte A, critério 3] mensagem do 409 diz a sala, o horário ocupado e o que fazer', async () => {
  await reservar(reservaExistente);

  const resposta = await reservar(outraReserva({ inicio: '2026-12-10T09:30', fim: '2026-12-10T10:30' }));
  const corpo = await resposta.json();

  assert.equal(
    corpo.erro,
    'A Sala Guaíba já está reservada das 09:00 às 10:00. Escolha outro horário ou outra sala.'
  );
});
