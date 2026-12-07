const test = require('node:test');
const assert = require('node:assert');
const dijkstra = require('../utils/dijkstra');
const { dijkstraDesde } = require('../utils/dijkstra');
const ColaPrioridad = require('../utils/colaprioridad');
const { distanciaMetros } = require('../utils/haversine');

// Grafo donde el camino directo A-D es más largo que A-B-C-D
const grafo = {
    A: { B: 1, D: 10 },
    B: { A: 1, C: 2 },
    C: { B: 2, D: 3 },
    D: { A: 10, C: 3 },
    E: {}, // aislado
};

test('la cola de prioridad devuelve los elementos en orden ascendente', () => {
    const cola = new ColaPrioridad((a, b) => a < b);
    [5, 3, 8, 1, 9, 2, 7].forEach((n) => cola.push(n));
    const salida = [];
    while (!cola.isEmpty()) salida.push(cola.pop());
    assert.deepStrictEqual(salida, [1, 2, 3, 5, 7, 8, 9]);
});

test('dijkstra encuentra el camino de menor peso, no el de menos saltos', () => {
    assert.deepStrictEqual(dijkstra(grafo, 'A', 'D'), ['A', 'B', 'C', 'D']);
    assert.strictEqual(dijkstraDesde(grafo, 'A').distances.D, 6);
});

test('dijkstra devuelve null si el destino no es alcanzable', () => {
    assert.strictEqual(dijkstra(grafo, 'A', 'E'), null);
});

test('dijkstra lanza error si el inicio no existe', () => {
    assert.throws(() => dijkstra(grafo, 'Z', 'A'), /no existe/);
});

test('haversine con coordenadas [lat, lng]', () => {
    // ~111.2 m por cada 0.001° de latitud
    const d = distanciaMetros([-4.0340, -79.2030], [-4.0350, -79.2030]);
    assert.ok(d > 110 && d < 112, `distancia inesperada: ${d}`);
});
