// Integración opcional con el sensor sísmico (Arduino por puerto serie).
// Solo se activa si se define SERIAL_PORT (ej. COM6 o /dev/ttyUSB0); en la nube queda desactivada.
const { enviarAlertaSismo } = require('./push');

const UMBRAL_MAGNITUD = 5;

function iniciarSensorSismo() {
    const path = process.env.SERIAL_PORT;
    if (!path) {
        console.log('Sensor sísmico desactivado (SERIAL_PORT no definido)');
        return;
    }

    let SerialPort;
    let ReadlineParser;
    try {
        ({ SerialPort } = require('serialport'));
        ({ ReadlineParser } = require('@serialport/parser-readline'));
    } catch (err) {
        console.error('serialport no está instalado; el sensor sísmico queda desactivado', err.message);
        return;
    }

    const port = new SerialPort({ path, baudRate: Number(process.env.SERIAL_BAUD || 9600), autoOpen: false });
    const parser = port.pipe(new ReadlineParser());
    let alertaEnviada = false;

    parser.on('data', async (linea) => {
        const magnitud = parseFloat(linea);
        if (!Number.isFinite(magnitud)) return;

        if (magnitud >= UMBRAL_MAGNITUD && !alertaEnviada) {
            alertaEnviada = true;
            try {
                const r = await enviarAlertaSismo(magnitud);
                console.log(`Alerta de sismo M${magnitud} enviada`, r);
            } catch (err) {
                console.error('Error al enviar la alerta de sismo', err);
                alertaEnviada = false;
            }
        } else if (magnitud < UMBRAL_MAGNITUD) {
            alertaEnviada = false;
        }
    });

    // Reintenta abrir el puerto cada 10 s si el sensor se desconecta
    const abrir = () => {
        if (port.isOpen) return;
        port.open((err) => {
            if (err) console.error(`Sensor sísmico (${path}): ${err.message}`);
            else console.log(`Sensor sísmico escuchando en ${path}`);
        });
    };
    abrir();
    setInterval(abrir, 10000).unref();
}

module.exports = { iniciarSensorSismo };
