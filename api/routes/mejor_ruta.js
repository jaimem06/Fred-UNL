const express = require('express');
const router = express.Router();
const { rutaMasCorta } = require('../utils/calcular_ruta.js');
const buscarNodoMasCercano = require('../utils/nodo_cercano.js');
const buscarNodoPDEMasCercano = require('../utils/nodoPDE.js');
const { obtenerDatosGrafo } = require('../utils/crear_grafo.js');

/**
 * POST /camino_minimo
 * body.inicio: { coords: [lat, lng] }  (GPS del usuario)  ó  "Nombre del nodo"
 * body.fin (opcional): nombre del nodo destino; por defecto, el Punto de Encuentro más cercano.
 */
router.post('/camino_minimo', async (req, res) => {
    let { inicio, fin } = req.body || {};

    if (!inicio) {
        return res.status(400).json({ error: 'Debes proporcionar un nodo de inicio' });
    }

    const { porNombre } = await obtenerDatosGrafo();

    if (Array.isArray(inicio.coords)) {
        const nodoInicio = await buscarNodoMasCercano(inicio);
        if (nodoInicio.error) {
            return res.status(400).json({ error: nodoInicio.error });
        }
        inicio = nodoInicio.properties.nombre;
    } else if (typeof inicio === 'string') {
        if (!porNombre[inicio]) {
            return res.status(404).json({ error: 'El nodo de inicio no se encontró en la base de datos' });
        }
    } else {
        return res.status(400).json({ error: 'El nodo de inicio debe ser un objeto con la propiedad coords o un string' });
    }

    if (!fin) {
        fin = await buscarNodoPDEMasCercano(inicio);
        if (!fin) {
            return res.status(404).json({ error: 'No hay un punto de encuentro alcanzable desde el inicio' });
        }
    } else if (!porNombre[fin]) {
        return res.status(404).json({ error: 'El nodo final no se encontró en la base de datos' });
    }

    const ruta = await rutaMasCorta(inicio, fin);
    if (!ruta) {
        return res.status(404).json({ error: 'No existe un camino entre el inicio y el destino' });
    }
    res.json(ruta);
});

module.exports = router;
