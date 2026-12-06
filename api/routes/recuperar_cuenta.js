const express = require('express');
const crypto = require('crypto');
const router = express.Router();
const mongoose = require('mongoose');
const User = mongoose.model('User');
const nodemailer = require('nodemailer');

const correoConfigurado = () => Boolean(process.env.EMAIL_USERNAME && process.env.EMAIL_PASSWORD);

router.post('/recuperar_cuenta', async (req, res) => {
    const { email } = req.body || {};
    if (!correoConfigurado()) {
        return res.status(503).json({ error: 'La recuperación de cuenta por correo no está habilitada en este servidor.' });
    }

    const user = await User.findOne({ email });
    if (!user) {
        return res.status(400).json({ message: 'No existe una cuenta con ese correo electrónico' });
    }

    // Código aleatorio de 6 dígitos, válido por 1 hora
    const token = crypto.randomInt(100000, 1000000);
    user.TokenrecuperarCuenta = String(token);
    user.TokenVencimiento = Date.now() + 3600000;
    await user.save();

    const transporter = nodemailer.createTransport({
        service: 'Gmail',
        auth: { user: process.env.EMAIL_USERNAME, pass: process.env.EMAIL_PASSWORD }
    });

    try {
        await transporter.sendMail({
            to: email,
            from: `"FRED-UNL" <${process.env.EMAIL_USERNAME}>`,
            subject: 'Restablecimiento de contraseña',
            html: `
                <h1>FRED-UNL Restablecer Contraseña</h1>
                <p>Copia el siguiente código para restablecer tu contraseña:</p>
                <span style="font-size: 24px; color: #2A364E; border: 2px solid #B3DFE8; border-radius: 10px; padding: 5px;"><strong>${token}</strong></span>
                <p>El código expirará en 1 hora.</p>
                <p>Si no solicitaste un restablecimiento de contraseña, por favor, ignora este correo electrónico.</p>
            `
        });
    } catch (err) {
        console.error('Error al enviar el correo de recuperación', err.message);
        return res.status(500).json({ error: 'No se pudo enviar el correo electrónico de restablecimiento de contraseña.' });
    }
    res.json({ message: 'Se ha enviado un correo electrónico con más instrucciones.' });
});

// Restablecer la contraseña con el código recibido
router.post('/reset/:token', async (req, res) => {
    const { token } = req.params;
    const { password } = req.body || {};
    if (!password || password.length < 6) {
        return res.status(400).json({ message: 'La contraseña debe tener al menos 6 caracteres' });
    }

    const user = await User.findOne({ TokenrecuperarCuenta: String(token), TokenVencimiento: { $gt: Date.now() } });
    if (!user) {
        return res.status(400).json({ message: 'El código de restablecimiento es inválido o ha vencido' });
    }

    user.password = password; // el hook pre('save') la hashea
    user.TokenrecuperarCuenta = undefined;
    user.TokenVencimiento = undefined;
    await user.save();

    res.json({ message: 'Tu contraseña ha sido cambiada' });
});

module.exports = router;
