const { obtenerDatosGrafo } = require('./crear_grafo');
const { distanciaMetros } = require('./haversine');

const DISTANCIA_MAXIMA_METROS = 50;

/**
 * Busca el nodo más cercano a `inicio.coords` ([lat, lng]) dentro de 50 m.
 * Se calcula con Haversine sobre los nodos en memoria (unos cientos), en lugar de `$near`,
 * porque las coordenadas están guardadas como [lat, lng] y `$near` las interpretaría al revés.
 */
const buscarNodoMasCercano = async (inicio) => {
    const coords = inicio && inicio.coords;
    if (!Array.isArray(coords) || coords.length !== 2 || !coords.every(Number.isFinite)) {
        return { error: 'Coordenadas inválidas, se espera [latitud, longitud].' };
    }

    const { nodos } = await obtenerDatosGrafo();
    let masCercano = null;
    let menorDistancia = Infinity;
    for (const nodo of nodos) {
        const d = distanciaMetros(coords, nodo.geometry.coordinates);
        if (d < menorDistancia) {
            menorDistancia = d;
            masCercano = nodo;
        }
    }

    if (!masCercano || menorDistancia > DISTANCIA_MAXIMA_METROS) {
        return { error: 'Te encuentras fuera del campus.' };
    }
    return masCercano;
};

module.exports = buscarNodoMasCercano;
