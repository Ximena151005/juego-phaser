
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const codigo = fs.readFileSync(
    path.join(__dirname, '../codigo/nube.js'),
    'utf8'
);

function crearCloud(fetchSimulado) {
    return vm.runInNewContext(codigo + '\nCloud;', {
        CONFIG: {
            API_URL: '/api',
            MAX_SCORE: 100000
        },
        fetch: fetchSimulado,
        AbortController,
        setTimeout,
        clearTimeout
    });
}

function respuestaCorrecta(datos = { ok: true }) {
    return {
        ok: true,
        status: 200,
        text: async () => JSON.stringify(datos)
    };
}

// VALIDACION DEL ALIAS

test('UT-N01: Aceptar alias valido', () => {
    const Cloud = crearCloud();
    assert.equal(Cloud.validAlias('Ana'), true);
});

test('UT-N02: Aceptar alias con numeros', () => {
    const Cloud = crearCloud();
    assert.equal(Cloud.validAlias('Jugador01'), true);
});

test('UT-N03: Aceptar alias con espacios', () => {
    const Cloud = crearCloud();
    assert.equal(Cloud.validAlias('Jose Luis'), true);
});

test('UT-N04: Rechazar alias vacio', () => {
    const Cloud = crearCloud();
    assert.equal(Cloud.validAlias(''), false);
});

test('UT-N05: Rechazar alias demasiado corto', () => {
    const Cloud = crearCloud();
    assert.equal(Cloud.validAlias('ab'), false);
});

test('UT-N06: Rechazar alias demasiado largo', () => {
    const Cloud = crearCloud();
    assert.equal(
        Cloud.validAlias('abcdefghijklm'), false
    );
});

test('UT-N07: Rechazar simbolos invalidos', () => {
    const Cloud = crearCloud();
    assert.equal(Cloud.validAlias('Ana@!'), false);
});

// VALIDACION DE PUNTUACIONES

test('UT-N08: Limitar puntuaciones negativas', async () => {
    const Cloud = crearCloud(async (url, opts) => {
        const datos = JSON.parse(opts.body);
        assert.equal(datos.puntos, 0);
        return respuestaCorrecta();
    });

    await Cloud.saveScore('Ana', -50, 1);
});

test('UT-N09: Limitar puntuacion maxima', async () => {
    const Cloud = crearCloud(async (url, opts) => {
        const datos = JSON.parse(opts.body);
        assert.equal(datos.puntos, 100000);
        return respuestaCorrecta();
    });

    await Cloud.saveScore('Ana', 999999, 1);
});

test('UT-N10: Redondear puntuaciones decimales', async () => {
    const Cloud = crearCloud(async (url, opts) => {
        const datos = JSON.parse(opts.body);
        assert.equal(datos.puntos, 123);
        return respuestaCorrecta();
    });

    await Cloud.saveScore('Ana', 123.9, 1);
});

// COMUNICACION CON LA API

test('UT-N11: Enviar puntuacion mediante POST', async () => {
    const Cloud = crearCloud(async (url, opts) => {
        assert.equal(url, '/api/partidas');
        assert.equal(opts.method, 'POST');

        const datos = JSON.parse(opts.body);

        assert.equal(datos.alias, 'Ana');
        assert.equal(datos.puntos, 500);
        assert.equal(datos.nivel, 2);

        return respuestaCorrecta();
    });

    await Cloud.saveScore('Ana', 500, 2);
});

test('UT-N12: No enviar alias invalido', async () => {
    let peticionRealizada = false;

    const Cloud = crearCloud(async () => {
        peticionRealizada = true;
        return respuestaCorrecta();
    });

    await assert.rejects(
        Cloud.saveScore('ab', 500, 1),
        /alias inválido/
    );

    assert.equal(peticionRealizada, false);
});

test('UT-N13: Consultar ranking', async () => {
    const Cloud = crearCloud(async (url) => {
        assert.equal(url, '/api/ranking');

        return respuestaCorrecta([
            { alias: 'Ana', puntos: 500 }
        ]);
    });

    const ranking = await Cloud.top10();

    assert.equal(ranking.length, 1);
    assert.equal(ranking[0].alias, 'Ana');
    assert.equal(ranking[0].puntos, 500);
});

test('UT-N14: Controlar errores HTTP', async () => {
    const Cloud = crearCloud(async () => ({
        ok: false,
        status: 500
    }));

    await assert.rejects(
        Cloud.top10(),
        /HTTP 500/
    );
});

test('UT-N15: Controlar perdida de conexion', async () => {
    const Cloud = crearCloud(async () => {
        throw new Error('Sin conexion');
    });

    await assert.rejects(
        Cloud.top10(),
        /Sin conexion/
    );
});
