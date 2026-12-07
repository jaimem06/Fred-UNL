const { obtenerDatosGrafo } = require('./crear_grafo');
const { dijkstraDesde } = require('./dijkstra');

/**
 * Devuelve el nombre del Punto de Encuentro (nodo tipo "PDE") más cercano por la red
 * de caminos a partir de `nombreInicio`, o null si ninguno es alcanzable.
 * Una sola pasada de Dijkstra sobre el grafo en memoria.
 */
async function buscarNodoPDEMasCercano(nombreInicio) {
    const { grafo, nodos } = await obtenerDatosGrafo();
    const { distances } = dijkstraDesde(grafo, nombreInicio);

    let mejor = null;
    for (const nodo of nodos) {
        if (nodo.properties.tipo !== 'PDE') continue;
        const d = distances[nodo.properties.nombre];
        if (d !== undefined && d < Infinity && (mejor === null || d < mejor.distancia)) {
            mejor = { nombre: nodo.properties.nombre, distancia: d };
        }
    }
    return mejor ? mejor.nombre : null;
}

module.exports = buscarNodoPDEMasCercano;
