const { Expo } = require('expo-server-sdk');
const PushToken = require('../models/notificacion_token');

const expo = new Expo();

/**
 * Envía la alerta de sismo a todos los dispositivos registrados.
 * Devuelve { enviados, errores } con el número de mensajes aceptados/rechazados por Expo.
 */
async function enviarAlertaSismo(magnitud) {
    const tokens = await PushToken.find().lean();
    const cuerpo = magnitud
        ? `Se ha detectado un sismo de magnitud ${magnitud}. Revisa la ruta de evacuación 📍`
        : 'Revisa la ruta de evacuación 📍';

    const mensajes = tokens
        .map((t) => t.token)
        .filter((token) => Expo.isExpoPushToken(token))
        .map((to) => ({
            to,
            sound: 'default',
            title: '¡Alerta de sismo! 🚨',
            body: cuerpo,
            data: { tipo: 'sismo', magnitud: magnitud || null },
            priority: 'high',
            ios: { subtitle: 'Alerta de sismo' },
        }));

    let enviados = 0;
    let errores = 0;
    for (const chunk of expo.chunkPushNotifications(mensajes)) {
        const tickets = await expo.sendPushNotificationsAsync(chunk);
        for (const ticket of tickets) {
            if (ticket.status === 'ok') enviados += 1;
            else errores += 1;
        }
    }
    return { dispositivos: mensajes.length, enviados, errores };
}

module.exports = { enviarAlertaSismo };
