
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

const codigo = fs.readFileSync(
    path.join(__dirname, '../servidor/servidor.js'),
    'utf8'
);

function crearServidor() {
    const rutas = {};
    const partidas = [];

    const conexion = {
        beginTransaction: async () => {},

        execute: async (sql, datos) => {
            if (sql.includes('INSERT INTO jugadores')) {
                return [{ insertId: 1 }];
            }

            partidas.push({
                jugador: datos[0],
                puntos: datos[1],
                nivel: datos[2]
            });

            return [{ affectedRows: 1 }];
        },

        commit: async () => {},
        rollback: async () => {},
        release: () => {}
    };

    const pool = {
        getConnection: async () => conexion,

        query: async () => [[
            { alias: 'Ana', puntos: 500 },
            { alias: 'Luis', puntos: 300 }
        ]]
    };

    const app = {
        disable: () => {},
        set: () => {},
        use: () => {},

        post: (ruta, ...funciones) => {
            rutas['POST ' + ruta] =
                funciones[funciones.length - 1];
        },

        get: (ruta, funcion) => {
            rutas['GET ' + ruta] = funcion;
        },

        listen: () => {}
    };

    const express = () => app;

    express.json = () => {};
    express.static = () => {};

    vm.runInNewContext(codigo, {
        require: nombre => {
            if (nombre === 'dotenv') {
                return { config: () => {} };
            }

            if (nombre === 'express') {
                return express;
            }

            if (nombre === 'mysql2/promise') {
                return { createPool: () => pool };
            }

            if (nombre === 'path') {
                return path;
            }

            throw new Error(
                'Modulo no esperado: ' + nombre
            );
        },

        process: { env: {} },
        __dirname: path.join(__dirname, '../servidor'),
        console,
        setInterval: () => ({ unref: () => {} })
    });

    async function ejecutar(metodo, ruta, body = {}) {
        const resultado = {
            status: 200,
            datos: null,
            headers: {}
        };

        const res = {
            status(codigo) {
                resultado.status = codigo;
                return this;
            },

            json(datos) {
                resultado.datos = datos;
                return this;
            },

            set(nombre, valor) {
                resultado.headers[nombre] = valor;
                return this;
            }
        };

        await rutas[metodo + ' ' + ruta](
            {
                body,
                ip: '127.0.0.1'
            },
            res
        );

        return resultado;
    }

    return { ejecutar, partidas };
}

// PRUEBAS FUNCIONALES

const casos = [
    ['FT-01: Alias vacio',
        '', 500, 1, 400],

    ['FT-02: Alias corto',
        'ab', 500, 1, 400],

    ['FT-03: Alias largo',
        'abcdefghijklm', 500, 1, 400],

    ['FT-04: Alias con simbolos',
        'Ana@', 500, 1, 400],

    ['FT-05: Alias no valido',
        123, 500, 1, 400],

    ['FT-06: Puntos negativos',
        'Ana', -1, 1, 400],

    ['FT-07: Puntos superiores al limite',
        'Ana', 100001, 1, 400],

    ['FT-08: Puntos decimales',
        'Ana', 10.5, 1, 400],

    ['FT-09: Puntos no numericos',
        'Ana', 'abc', 1, 400],

    ['FT-10: Nivel inferior al permitido',
        'Ana', 500, 0, 400],

    ['FT-11: Nivel superior al permitido',
        'Ana', 500, 4, 400],

    ['FT-12: Partida valida',
        'Ana', 500, 1, 201]
];

for (const [nombre, alias, puntos, nivel, esperado] of casos) {
    test(nombre, async () => {
        const servidor = crearServidor();

        const r = await servidor.ejecutar(
            'POST',
            '/api/partidas',
            { alias, puntos, nivel }
        );

        assert.equal(r.status, esperado);

        assert.equal(
            servidor.partidas.length,
            esperado === 201 ? 1 : 0
        );
    });
}

// PRUEBAS DE GUARDADO Y CONSULTA SIMULADOS

test('IT-S01: Guardar puntuacion', async () => {
    const servidor = crearServidor();

    const r = await servidor.ejecutar(
        'POST',
        '/api/partidas',
        {
            alias: 'Ana',
            puntos: 500,
            nivel: 2
        }
    );

    assert.equal(r.status, 201);
    assert.equal(servidor.partidas[0].puntos, 500);
    assert.equal(servidor.partidas[0].nivel, 2);
});

test('IT-S02: Consultar ranking', async () => {
    const servidor = crearServidor();

    const r = await servidor.ejecutar(
        'GET',
        '/api/ranking'
    );

    assert.equal(r.status, 200);
    assert.equal(r.datos.length, 2);
    assert.equal(r.datos[0].alias, 'Ana');
    assert.equal(r.datos[0].puntos, 500);
});

// PRUEBAS PARA DETECTAR DEFECTOS

const defectos = [
    ['DEF-01: Rechazar puntos nulos',
        null, 1],

    ['DEF-02: Rechazar puntos como texto',
        '500', 1],

    ['DEF-02b: Rechazar puntos como arreglo',
        [500], 1],

    ['DEF-02c: Rechazar puntos booleanos',
        true, 1],

    ['DEF-03: Rechazar nivel como texto',
        500, '2']
];

for (const [nombre, puntos, nivel] of defectos) {
    test(nombre, async () => {
        const servidor = crearServidor();

        const r = await servidor.ejecutar(
            'POST',
            '/api/partidas',
            {
                alias: 'Ana',
                puntos,
                nivel
            }
        );

        assert.equal(r.status, 400);
        assert.equal(servidor.partidas.length, 0);
    });
}
