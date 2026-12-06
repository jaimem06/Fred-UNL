// Autenticación por JWT (cabecera "Authorization: Bearer <token>")
const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
require('../models/user'); // registra el modelo antes de usarlo
const User = mongoose.model('User');

async function requireToken(req, res, next) {
    const { authorization } = req.headers;
    if (!authorization || !authorization.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Debe estar conectado: token no proporcionado' });
    }

    let payload;
    try {
        payload = jwt.verify(authorization.slice('Bearer '.length), process.env.JWT_SECRET);
    } catch {
        return res.status(401).json({ error: 'Debe estar conectado: token inválido' });
    }

    const user = await User.findById(payload._id).select('-password -TokenrecuperarCuenta -TokenVencimiento');
    if (!user) {
        return res.status(401).json({ error: 'El usuario ya no existe' });
    }
    req.user = user;
    next();
}

/** Igual que requireToken, pero además exige rol "Administrador" (usuarios del dashboard). */
function requireAdmin(req, res, next) {
    requireToken(req, res, (err) => {
        if (err) return next(err);
        if (req.user.rol !== 'Administrador') {
            return res.status(403).json({ error: 'Se requiere rol de Administrador' });
        }
        next();
    }).catch(next);
}

module.exports = requireToken;
module.exports.requireToken = requireToken;
module.exports.requireAdmin = requireAdmin;
