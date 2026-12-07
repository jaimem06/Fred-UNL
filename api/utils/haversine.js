// Radio medio de la Tierra en kilómetros
const R = 6371;

function aRadianes(grados) {
    return grados * (Math.PI / 180);
}

/**
 * Distancia en metros (2 decimales) entre dos puntos [lat, lng].
 * NOTA: en este proyecto `geometry.coordinates` guarda [latitud, longitud]
 * (no el orden [lng, lat] del estándar GeoJSON); dashboard y app usan la misma convención.
 */
function distanciaMetros([latA, lngA], [latB, lngB]) {
    const dLat = aRadianes(latB - latA);
    const dLng = aRadianes(lngB - lngA);
    const a = Math.sin(dLat / 2) ** 2 +
        Math.cos(aRadianes(latA)) * Math.cos(aRadianes(latB)) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return parseFloat((R * c * 1000).toFixed(2));
}

/** Distancia en metros entre dos nodos (documentos con geometry.coordinates). Complejidad O(1). */
function Haversine(nodoA, nodoB) {
    return distanciaMetros(nodoA.geometry.coordinates, nodoB.geometry.coordinates);
}

module.exports = Haversine;
module.exports.distanciaMetros = distanciaMetros;
