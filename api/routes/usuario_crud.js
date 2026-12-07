const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const User = mongoose.model('User');
const bcrypt = require('bcryptjs');
const { requireAdmin } = require('../Middlewares/AuthTokenRequired');

// Campos que nunca salen de la API
const OCULTOS = '-password -TokenrecuperarCuenta -TokenVencimiento';

// Todas las operaciones sobre usuarios son del dashboard (solo administradores)
router.post('/register', requireAdmin, async (req, res) => {
    const { name, email, password, rol, dob } = req.body || {};
    if (!name || !email || !password || !rol || !dob) {
        return res.status(400).json(['Todos los campos son obligatorios']);
    }

    if (await User.findOne({ email })) {
        return res.status(400).json(['Ya existe un usuario con este correo electrónico']);
    }

    const user = await User.create({ name, email, password, rol, dob });
    res.status(201).json({ user: { _id: user._id, name: user.name, email: user.email, rol: user.rol } });
});

router.get('/user/:id', requireAdmin, async (req, res) => {
    const user = await User.findById(req.params.id).select(OCULTOS);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json(user);
});

router.get('/read_users', requireAdmin, async (req, res) => {
    const { nombre, email, rol } = req.query;
    const query = {};
    if (nombre) query.name = String(nombre);
    if (email) query.email = String(email);
    if (rol) query.rol = String(rol);
    res.json(await User.find(query).select(OCULTOS));
});

// Actualizar usuario. La contraseña solo cambia si se envía una nueva.
router.put('/user/:id', requireAdmin, async (req, res) => {
    const { name, email, password, rol, dob } = req.body || {};
    const cambios = { name, email, rol, dob };
    if (password) {
        cambios.password = await bcrypt.hash(password, 10);
    }
    Object.keys(cambios).forEach((k) => cambios[k] === undefined && delete cambios[k]);

    const user = await User.findByIdAndUpdate(req.params.id, cambios, { new: true, runValidators: true });
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ message: 'Usuario actualizado correctamente' });
});

router.delete('/user/:id', requireAdmin, async (req, res) => {
    if (String(req.user._id) === req.params.id) {
        return res.status(400).json({ error: 'No puedes eliminar tu propio usuario' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
    res.json({ message: 'Usuario eliminado correctamente' });
});

module.exports = router;
