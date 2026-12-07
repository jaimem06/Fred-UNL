const Nodo = require('../models/nodo.js');

// Caché en memoria del grafo del campus. Se invalida cada vez que el CRUD de nodos
// modifica la colección, así las rutas reflejan los cambios sin reiniciar la API.
let cache = null;
let construyendo = null;
let version = 0; // evita guardar en caché un grafo construido antes de una invalidación

async function construir() {
    const nodos = await Nodo.find().lean();
    const grafo = {};
    const porNombre = {};

    for (const nodo of nodos) {
        porNombre[nodo.properties.nombre] = nodo;
        grafo[nodo.properties.nombre] = {};
    }

    for (const nodo of nodos) {
        for (const conexion of nodo.properties.conexiones || []) {
            if (!porNombre[conexion.nodo]) {
                console.warn(`Conexión huérfana: "${nodo.properties.nombre}" -> "${conexion.nodo}"`);
                continue;
            }
            grafo[nodo.properties.nombre][conexion.nodo] = conexion.distancia;
        }
    }

    return { grafo, nodos, porNombre };
}

/** Devuelve { grafo, nodos, porNombre }, construyéndolo si hace falta. */
async function obtenerDatosGrafo() {
    if (cache) return cache;
    if (!construyendo) {
        const versionInicial = version;
        construyendo = construir()
            .then((datos) => {
                if (versionInicial === version) cache = datos;
                return datos;
            })
            .finally(() => {
                construyendo = null;
            });
    }
    return construyendo;
}

async function obtenerGrafo() {
    return (await obtenerDatosGrafo()).grafo;
}

function invalidarGrafo() {
    version += 1;
    cache = null;
    construyendo = null;
}

module.exports = { obtenerGrafo, obtenerDatosGrafo, invalidarGrafo };
