const express = require('express');
const cors = require('cors');

// Modelos (registran sus esquemas en mongoose antes de cargar las rutas)
require('./models/user');

const { requireToken } = require('./Middlewares/AuthTokenRequired');

function crearApp({ corsOrigins = process.env.CORS_ORIGINS } = {}) {
    const app = express();

    // Orígenes permitidos (dashboard). La app móvil no envía Origin, así que no se ve afectada.
    const origenes = (corsOrigins || 'http://localhost:5173')
        .split(',')
        .map((o) => o.trim())
        .filter(Boolean);
    app.use(cors({ origin: origenes }));
    app.use(express.json());

    app.get('/health', (req, res) => res.json({ status: 'ok', uptime: Math.round(process.uptime()) }));

    app.use(require('./routes/authlogin_mobile'));
    app.use(require('./routes/authlogin_web'));
    app.use(require('./routes/usuario_crud'));
    app.use('/nodos', require('./routes/nodo_crud'));
    app.use(require('./routes/buscar_ncercano'));
    app.use(require('./routes/mejor_ruta'));
    app.use('/planemergencia', require('./routes/planemergencia_crud'));
    app.use('/brigadista', require('./routes/brigadista_crud'));
    app.use(require('./routes/token_notificacion'));
    app.use(require('./routes/notificacion'));
    app.use(require('./routes/recuperar_cuenta'));

    app.get('/', requireToken, (req, res) => res.json(req.user));

    app.use((req, res) => res.status(404).json({ error: 'Ruta no encontrada' }));

    // Express 5 envía aquí los errores de los handlers async
    app.use((err, req, res, next) => {
        if (res.headersSent) return next(err);
        const status = err.name === 'CastError' || err.name === 'ValidationError' ? 400 : (err.status || 500);
        if (status === 500) console.error(`${req.method} ${req.originalUrl}:`, err);
        res.status(status).json({ error: status === 500 ? 'Error interno del servidor' : err.message });
    });

    return app;
}

module.exports = { crearApp };
