const express = require('express');
const router = express.Router();
const buscarNodoMasCercano = require('../utils/nodo_cercano');

router.post('/buscar_nodoCercano', async (req, res) => {
    const resultado = await buscarNodoMasCercano({ coords: req.body && req.body.coords });

    if (resultado.error) {
        return res.status(400).json({ error: resultado.error });
    }

    res.json({ nombreNodoMasCercano: resultado.properties.nombre });
});

module.exports = router;
