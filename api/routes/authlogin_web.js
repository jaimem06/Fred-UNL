const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = mongoose.model('User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { requireAdmin } = require('../Middlewares/AuthTokenRequired');

const TOKEN_EXPIRACION = '7d';

// Inicio de sesión del dashboard web (solo administradores)
router.post('/login_web', async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
        return res.status(422).json({ message: 'Añadir correo electrónico o contraseña' });
    }

    const savedUser = await User.findOne({ email });
    const valido = savedUser && await bcrypt.compare(password, savedUser.password);
    if (!valido) {
        return res.status(422).json({ message: 'Credenciales no válidas' });
    }
    if (savedUser.rol !== 'Administrador') {
        return res.status(403).json({ message: 'No tienes permiso para acceder al Dashboard \n Atentamente: FRED-UNL' });
    }

    const token = jwt.sign({ _id: savedUser._id }, process.env.JWT_SECRET, { expiresIn: TOKEN_EXPIRACION });
    res.json({ token, user: { _id: savedUser._id, name: savedUser.name, email: savedUser.email, rol: savedUser.rol } });
});

// Valida el token guardado por el dashboard
router.get('/verifyToken', requireAdmin, (req, res) => {
    const { _id, name, email, rol } = req.user;
    res.json({ user: { _id, name, email, rol } });
});

// El token vive en el cliente; el logout solo confirma
router.get('/logout', (req, res) => res.sendStatus(200));

module.exports = router;
