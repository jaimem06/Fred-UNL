const dijkstra = require('./dijkstra.js');
const { obtenerDatosGrafo } = require('./crear_grafo.js');

/**
 * Ruta más corta entre dos nodos (por nombre).
 * Devuelve { ruta: [{ nombre, coordenadas, tipo }], totalDistancia } o null si no hay camino.
 */
async function rutaMasCorta(inicio, fin) {
    const { grafo, porNombre } = await obtenerDatosGrafo();
    const ruta = dijkstra(grafo, inicio, fin);
    if (!ruta) return null;

    let totalDistancia = 0;
    const rutaCoordenadas = ruta.map((nombre, i) => {
        if (i < ruta.length - 1) {
            totalDistancia += grafo[nombre][ruta[i + 1]];
        }
        const nodo = porNombre[nombre];
        return { nombre, coordenadas: nodo.geometry.coordinates, tipo: nodo.properties.tipo };
    });

    return { ruta: rutaCoordenadas, totalDistancia: parseFloat(totalDistancia.toFixed(2)) };
}

exports.rutaMasCorta = rutaMasCorta;
