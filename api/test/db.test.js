const test = require('node:test');
const assert = require('node:assert');
const { normalizarUri, conectarDB } = require('../db');

const URI = 'mongodb+srv://user:pass@cluster0.abc.mongodb.net/fredunl?retryWrites=true';

test('normalizarUri limpia errores comunes al pegar la variable', () => {
    assert.strictEqual(normalizarUri(URI), URI);
    assert.strictEqual(normalizarUri(`  ${URI}\n`), URI);
    assert.strictEqual(normalizarUri(`"${URI}"`), URI);
    assert.strictEqual(normalizarUri(`'${URI}'`), URI);
    assert.strictEqual(normalizarUri(`mongo_URL=${URI}`), URI);
    assert.strictEqual(normalizarUri(`mongo_URL = "${URI}"`), URI);
});

test('conectarDB da un error claro y no filtra la contraseña', async () => {
    await assert.rejects(conectarDB('postgres://user:secreta@host/db'), (err) => {
        assert.match(err.message, /debe empezar con "mongodb\+srv:\/\/"/);
        assert.doesNotMatch(err.message, /secreta/);
        return true;
    });
    await assert.rejects(conectarDB('http://a:clave@host'), (err) => {
        assert.doesNotMatch(err.message, /clave|cla/);
        return true;
    });
    await assert.rejects(conectarDB(''), /\(vacío\)/);
    await assert.rejects(
        conectarDB('mongodb+srv://<usuario>:<password>@cluster0.abc.mongodb.net/'),
        /marcadores/
    );
});
