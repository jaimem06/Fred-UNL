// Pruebas de integración contra un MongoDB en memoria cargado con los nodos reales del campus.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const { EJSON } = mongoose.mongo.BSON;

process.env.JWT_SECRET = 'secreto-de-pruebas';
delete process.env.EMAIL_USERNAME;
delete process.env.EMAIL_PASSWORD;

const { crearApp } = require('../app');
const { invalidarGrafo } = require('../utils/crear_grafo');
const Nodo = require('../models/nodo');
const User = mongoose.model('User');

const leer = (f) => EJSON.parse(fs.readFileSync(path.join(__dirname, '..', 'seed', f), 'utf8'), { relaxed: false });

let mongod;
let server;
let base;
let tokenAdmin;

const api = async (metodo, ruta, { body, token } = {}) => {
    const res = await fetch(base + ruta, {
        method: metodo,
        headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });
    const texto = await res.text();
    let data;
    try { data = JSON.parse(texto); } catch { data = texto; }
    return { status: res.status, data };
};

test.before(async () => {
    mongod = await MongoMemoryServer.create();
    await mongoose.connect(mongod.getUri());
    await Nodo.collection.insertMany(leer('nodos.json'));
    await User.create({ name: 'Admin', email: 'admin@test.dev', password: 'admin123', rol: 'Administrador', dob: '2000-01-01' });
    await User.create({ name: 'Estudiante', email: 'est@test.dev', password: 'est123', rol: 'Estudiante', dob: '2000-01-01' });
    invalidarGrafo();
    server = crearApp().listen(0);
    base = `http://127.0.0.1:${server.address().port}`;
});

test.after(async () => {
    server && server.close();
    await mongoose.disconnect();
    mongod && await mongod.stop();
});

test('GET /health', async () => {
    const r = await api('GET', '/health');
    assert.strictEqual(r.status, 200);
    assert.strictEqual(r.data.status, 'ok');
});

test('login web: solo administradores, y el token se valida en /verifyToken', async () => {
    const malo = await api('POST', '/login_web', { body: { email: 'admin@test.dev', password: 'x' } });
    assert.strictEqual(malo.status, 422);

    const estudiante = await api('POST', '/login_web', { body: { email: 'est@test.dev', password: 'est123' } });
    assert.strictEqual(estudiante.status, 403);

    const ok = await api('POST', '/login_web', { body: { email: 'admin@test.dev', password: 'admin123' } });
    assert.strictEqual(ok.status, 200);
    tokenAdmin = ok.data.token;

    const v = await api('GET', '/verifyToken', { token: tokenAdmin });
    assert.strictEqual(v.status, 200);
    assert.strictEqual(v.data.user.email, 'admin@test.dev');

    assert.strictEqual((await api('GET', '/verifyToken', { token: 'falso' })).status, 401);
    assert.strictEqual((await api('GET', '/verifyToken')).status, 401);
});

test('login móvil devuelve token, _id y rol', async () => {
    const r = await api('POST', '/login_mobile', { body: { email: 'est@test.dev', password: 'est123' } });
    assert.strictEqual(r.status, 200);
    assert.ok(r.data.token && r.data._id);
    assert.strictEqual(r.data.rol, 'Estudiante');
});

test('las rutas de administración exigen token de administrador', async () => {
    assert.strictEqual((await api('GET', '/read_users')).status, 401);
    const est = await api('POST', '/login_mobile', { body: { email: 'est@test.dev', password: 'est123' } });
    assert.strictEqual((await api('GET', '/read_users', { token: est.data.token })).status, 403);
    assert.strictEqual((await api('POST', '/nodos/create_conexion', { body: {} })).status, 401);
    assert.strictEqual((await api('POST', '/simular_sismo')).status, 401);
});

test('/read_users no expone contraseñas', async () => {
    const r = await api('GET', '/read_users', { token: tokenAdmin });
    assert.strictEqual(r.status, 200);
    assert.ok(r.data.length >= 2);
    assert.ok(r.data.every((u) => u.password === undefined));
});

test('buscar nodo cercano: dentro y fuera del campus', async () => {
    const dentro = await api('POST', '/buscar_nodoCercano', { body: { coords: [-4.034410128753979, -79.20369350913462] } });
    assert.strictEqual(dentro.status, 200);
    assert.strictEqual(dentro.data.nombreNodoMasCercano, 'Biblioteca Central');

    const fuera = await api('POST', '/buscar_nodoCercano', { body: { coords: [-0.1807, -78.4678] } }); // Quito
    assert.strictEqual(fuera.status, 400);
    assert.match(fuera.data.error, /fuera del campus/);
});

test('camino mínimo desde GPS termina en un Punto de Encuentro', async () => {
    const r = await api('POST', '/camino_minimo', { body: { inicio: { coords: [-4.034410128753979, -79.20369350913462] } } });
    assert.strictEqual(r.status, 200, JSON.stringify(r.data));
    const { ruta, totalDistancia } = r.data;
    assert.strictEqual(ruta[0].nombre, 'Biblioteca Central');
    assert.strictEqual(ruta[ruta.length - 1].tipo, 'PDE');
    assert.ok(totalDistancia > 0 && totalDistancia < 2000, `distancia: ${totalDistancia}`);
});

test('camino mínimo por nombre de edificio y destino explícito', async () => {
    const r = await api('POST', '/camino_minimo', { body: { inicio: 'Biblioteca Central' } });
    assert.strictEqual(r.status, 200);
    const pde = r.data.ruta[r.data.ruta.length - 1].nombre;

    const explicito = await api('POST', '/camino_minimo', { body: { inicio: 'Biblioteca Central', fin: pde } });
    assert.deepStrictEqual(explicito.data, r.data);

    assert.strictEqual((await api('POST', '/camino_minimo', { body: { inicio: 'No existe' } })).status, 404);
});

test('el grafo se actualiza al crear nodos y conexiones (sin reiniciar)', async () => {
    const nuevo = {
        type: 'Feature',
        properties: { nombre: 'PDE de prueba', facultad: 'Pruebas', tipo: 'PDE' },
        geometry: { type: 'Point', coordinates: [-4.03442, -79.20368] }, // ~1 m de la Biblioteca
    };
    const c = await api('POST', '/nodos', { body: nuevo, token: tokenAdmin });
    assert.strictEqual(c.status, 201);

    const con = await api('POST', '/nodos/create_conexion', {
        body: { nombreNodoA: 'Biblioteca Central', nombreNodoB: 'PDE de prueba' },
        token: tokenAdmin,
    });
    assert.strictEqual(con.status, 200);

    const r = await api('POST', '/camino_minimo', { body: { inicio: 'Biblioteca Central' } });
    assert.deepStrictEqual(r.data.ruta.map((p) => p.nombre), ['Biblioteca Central', 'PDE de prueba']);

    const d = await api('DELETE', '/nodos/delete_nodo', { body: { coordinates: nuevo.geometry.coordinates }, token: tokenAdmin });
    assert.strictEqual(d.status, 200);
    const despues = await api('POST', '/camino_minimo', { body: { inicio: 'Biblioteca Central' } });
    assert.notStrictEqual(despues.data.ruta[despues.data.ruta.length - 1].nombre, 'PDE de prueba');
});

test('búsqueda de nodos no rompe con caracteres especiales de regex', async () => {
    const r = await api('GET', `/nodos/buscar_nodos/${encodeURIComponent('(((')}`);
    assert.strictEqual(r.status, 404);
});

test('recuperar cuenta sin correo configurado responde 503', async () => {
    const r = await api('POST', '/recuperar_cuenta', { body: { email: 'est@test.dev' } });
    assert.strictEqual(r.status, 503);
});

test('IDs inválidos responden 400, no 500', async () => {
    const r = await api('GET', '/user/no-es-un-id', { token: tokenAdmin });
    assert.strictEqual(r.status, 400);
});
