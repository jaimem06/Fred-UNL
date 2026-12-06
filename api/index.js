require('dotenv').config({ quiet: true });
const { conectarDB } = require('./db');
const { crearApp } = require('./app');
const { obtenerGrafo } = require('./utils/crear_grafo');
const { iniciarSensorSismo } = require('./utils/sensor_sismo');

const REQUERIDAS = ['mongo_URL', 'JWT_SECRET'];
const faltantes = REQUERIDAS.filter((v) => !process.env[v]);
if (faltantes.length) {
    console.error(`Faltan variables de entorno: ${faltantes.join(', ')}`);
    process.exit(1);
}

const port = process.env.PORT || 3000;

async function iniciar() {
    await conectarDB();
    await obtenerGrafo();
    console.log('Grafo del campus cargado');
    iniciarSensorSismo();
    crearApp().listen(port, () => console.log(`API funcionando en el puerto ${port}`));
}

iniciar().catch((err) => {
    console.error('No se pudo iniciar la API:', err);
    process.exit(1);
});
