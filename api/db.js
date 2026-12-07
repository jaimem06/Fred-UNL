const mongoose = require('mongoose');

/**
 * Limpia errores habituales al pegar la cadena en un panel de variables de entorno:
 * espacios/saltos de línea, comillas, o la línea completa del .env ("mongo_URL=...").
 */
function normalizarUri(valor = '') {
    let uri = String(valor).trim();
    uri = uri.replace(/^mongo_URL\s*=\s*/i, '');
    uri = uri.replace(/^(['"])(.*)\1$/, '$2').trim();
    return uri;
}

/** Describe el inicio del valor sin revelar credenciales (para mensajes de error). */
function describir(uri) {
    if (!uri) return '(vacío)';
    // Solo el esquema (lo anterior a "://") o, si no hay, los primeros 6 caracteres
    const esquema = uri.includes('://') ? `${uri.split('://')[0]}://` : uri.slice(0, 6);
    return `"${esquema}..." (${uri.length} caracteres)`;
}

async function conectarDB(valor = process.env.mongo_URL) {
    const uri = normalizarUri(valor);
    if (!/^mongodb(\+srv)?:\/\//.test(uri)) {
        throw new Error(
            `mongo_URL debe empezar con "mongodb+srv://" o "mongodb://", pero empieza con ${describir(uri)}. ` +
            'Pega solo la cadena de conexión, sin el nombre de la variable ni comillas.'
        );
    }
    if (/<[^>]+>/.test(uri)) {
        throw new Error('mongo_URL todavía contiene marcadores como <password> o <usuario>: reemplázalos por los valores reales.');
    }
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    console.log(`Conexión exitosa a la base de datos "${mongoose.connection.name}"`);
}

module.exports = { conectarDB, normalizarUri };
