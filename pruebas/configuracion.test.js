
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const codigo = fs.readFileSync(
    path.join(__dirname, '../codigo/configuracion.js'),
    'utf8'
);

const CONFIG = vm.runInNewContext(codigo + '\nCONFIG;');

test('UT-01: El jugador inicia con 3 vidas', () => {
    assert.equal(CONFIG.LIVES, 3);
});

test('UT-02: Puntuacion maxima de 100000', () => {
    assert.equal(CONFIG.MAX_SCORE, 100000);
});

test('UT-03: El juego contiene 3 niveles', () => {
    assert.equal(CONFIG.LEVELS.length, 3);
});

test('UT-04: Cada rana otorga 50 puntos', () => {
    assert.equal(CONFIG.RANA.puntos, 50);
});

test('UT-05: Velocidad inicial del nivel 1', () => {
    assert.equal(CONFIG.LEVELS[0].speed, 335);
});

test('UT-06: Velocidad inicial del nivel 2', () => {
    assert.equal(CONFIG.LEVELS[1].speed, 450);
});

test('UT-07: Velocidad inicial del nivel 3', () => {
    assert.equal(CONFIG.LEVELS[2].speed, 560);
});

test('UT-08: Velocidad maxima de 950', () => {
    assert.equal(CONFIG.MAX_SPEED, 950);
});

test('UT-09: Dificultad progresiva', () => {
    assert.ok(
        CONFIG.LEVELS[0].speed < CONFIG.LEVELS[1].speed &&
        CONFIG.LEVELS[1].speed < CONFIG.LEVELS[2].speed
    );
});

test('UT-10: Velocidades menores al limite maximo', () => {
    CONFIG.LEVELS.forEach(nivel => {
        assert.ok(nivel.speed < CONFIG.MAX_SPEED);
    });
});

test('UT-11: Cambio de nivel cada 1700 metros', () => {
    assert.equal(CONFIG.LEVEL_M, 1700);
});

test('UT-12: Ruta configurada para la API', () => {
    assert.equal(CONFIG.API_URL, '/api');
});
