const ColaPrioridad = require('./colaprioridad.js');

/**
 * Dijkstra sobre un grafo { nodo: { vecino: distancia } }.
 * Devuelve las distancias mínimas desde `startNode` a todos los nodos y el predecesor de cada uno.
 * Complejidad: O((V + E) log V) con la cola de prioridad (min-heap).
 */
function dijkstraDesde(graph, startNode) {
    if (!graph[startNode]) {
        throw new Error(`El nodo de inicio "${startNode}" no existe en el grafo`);
    }

    const distances = {};
    const previous = {};
    for (const node in graph) {
        distances[node] = Infinity;
        previous[node] = null;
    }
    distances[startNode] = 0;

    // En la cola guardamos [nodo, distancia] para no depender de `distances` mutables.
    const queue = new ColaPrioridad((a, b) => a[1] < b[1]);
    queue.push([startNode, 0]);
    const visited = new Set();

    while (!queue.isEmpty()) {
        const [currentNode] = queue.pop();
        if (visited.has(currentNode)) continue;
        visited.add(currentNode);

        for (const neighbor in graph[currentNode]) {
            const newDistance = distances[currentNode] + graph[currentNode][neighbor];
            if (newDistance < distances[neighbor]) {
                distances[neighbor] = newDistance;
                previous[neighbor] = currentNode;
                queue.push([neighbor, newDistance]);
            }
        }
    }

    return { distances, previous };
}

/** Reconstruye el camino hasta `endNode` a partir de los predecesores. */
function reconstruirCamino(previous, startNode, endNode) {
    const path = [endNode];
    let current = endNode;
    while (previous[current] != null) {
        current = previous[current];
        path.unshift(current);
    }
    return path[0] === startNode ? path : null; // null si no hay camino
}

/** Camino más corto entre dos nodos (lista de nombres) o null si no son alcanzables. */
function dijkstra(graph, startNode, endNode) {
    const { previous } = dijkstraDesde(graph, startNode);
    return reconstruirCamino(previous, startNode, endNode);
}

module.exports = dijkstra;
module.exports.dijkstraDesde = dijkstraDesde;
module.exports.reconstruirCamino = reconstruirCamino;
