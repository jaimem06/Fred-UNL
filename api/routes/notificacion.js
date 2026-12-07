const express = require('express');
const router = express.Router();
const { enviarAlertaSismo } = require('../utils/push');
const { requireAdmin } = require('../Middlewares/AuthTokenRequired');

// Envía la alerta de sismo manualmente desde el dashboard
router.post('/enviar_notificacion', requireAdmin, async (req, res) => {
    const resultado = await enviarAlertaSismo();
    res.json({ success: true, message: 'Notificaciones enviadas', ...resultado });
});

// Simula un sismo (sin el sensor físico). body.magnitud opcional, por defecto 6.5
router.post('/simular_sismo', requireAdmin, async (req, res) => {
    const magnitud = Number((req.body && req.body.magnitud) || 6.5);
    if (!Number.isFinite(magnitud) || magnitud <= 0 || magnitud > 10) {
        return res.status(400).json({ success: false, message: 'Magnitud inválida' });
    }
    const resultado = await enviarAlertaSismo(magnitud);
    res.json({ success: true, message: `Sismo simulado de magnitud ${magnitud}`, magnitud, ...resultado });
});

module.exports = router;
