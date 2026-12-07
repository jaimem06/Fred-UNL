const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = mongoose.model('User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

// Inicio de sesión de la app móvil
router.post('/login_mobile', async (req, res) => {
    const { email, password } = req.body || {};
    if (!email || !password) {
        return res.status(422).json({ error: 'Añadir correo electrónico o contraseña' });
    }

    const savedUser = await User.findOne({ email });
    const valido = savedUser && await bcrypt.compare(password, savedUser.password);
    if (!valido) {
        return res.status(422).json({ error: 'Credenciales no válidas' });
    }

    const token = jwt.sign({ _id: savedUser._id }, process.env.JWT_SECRET, { expiresIn: '30d' });
    res.json({ token, _id: savedUser._id, rol: savedUser.rol });
});

module.exports = router;
