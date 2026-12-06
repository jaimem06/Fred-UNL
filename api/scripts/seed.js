// Carga los datos de demostración en la BD indicada por mongo_URL.
//   - nodos del campus y plan de emergencia: desde seed/*.json (exportados de la BD original)
//   - brigadistas: nombres ficticios (los reales no se publican)
//   - usuario administrador demo: SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
// Uso: npm run seed            -> solo llena colecciones vacías y crea/actualiza el admin
//      npm run seed -- --force -> reemplaza nodos, plan y brigadistas
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const mongoose = require('mongoose');
const { EJSON } = require('mongoose').mongo.BSON;
const { conectarDB } = require('../db');
require('../models/user');
const User = mongoose.model('User');
const Nodo = require('../models/nodo');
const PlanEmergencia = require('../models/plan_emergencia');
const Brigadista = require('../models/brigadista');

const FORCE = process.argv.includes('--force');
const leer = (archivo) =>
    EJSON.parse(fs.readFileSync(path.join(__dirname, '..', 'seed', archivo), 'utf8'), { relaxed: false });

const NOMBRES = ['Andrea', 'Carlos', 'Diana', 'Esteban', 'Fernanda', 'Gabriel', 'Hilda', 'Iván', 'Julia', 'Kevin',
    'Lucía', 'Mateo', 'Natalia', 'Óscar', 'Paola', 'Ricardo', 'Sofía', 'Tomás', 'Valeria', 'Xavier'];
const APELLIDOS = ['Aguirre', 'Benítez', 'Cueva', 'Díaz', 'Espinoza', 'Flores', 'Guamán', 'Herrera', 'Jaramillo',
    'León', 'Montaño', 'Ochoa', 'Pineda', 'Quezada', 'Romero', 'Sarango', 'Torres', 'Valdivieso', 'Vélez', 'Zhunio'];
const AREAS = [
    'Educación el Arte y la Comunicación',
    'Agropecuaria y de Recursos Nat Renovables',
    'Energía, las Ind y los Recursos Nat No Renovables',
    'Jurídica, Social y Administrativa',
    'Administración Central',
    'Salud Humana',
    'Educación a Distancia',
];

function brigadistasFicticios() {
    let i = 0;
    const persona = () => {
        const n = `${NOMBRES[i % NOMBRES.length]} ${APELLIDOS[(i * 7) % APELLIDOS.length]} ${APELLIDOS[(i * 3 + 5) % APELLIDOS.length]}`;
        i += 1;
        return n;
    };
    return AREAS.map((area) => ({
        area,
        titular: [1, 2, 3].map((nroTitular) => ({ nombresCompletos: persona(), nroTitular })),
        reemplazo: [1, 2].map((nroReemplazo) => ({ nombresCompletos: persona(), nroReemplazo })),
    }));
}

async function cargar(Modelo, nombre, docs) {
    const existentes = await Modelo.countDocuments();
    if (existentes > 0 && !FORCE) {
        console.log(`${nombre}: ${existentes} documentos existentes, se omite (usa --force para reemplazar)`);
        return;
    }
    await Modelo.deleteMany({});
    await Modelo.collection.insertMany(docs);
    console.log(`${nombre}: ${docs.length} documentos cargados`);
}

(async () => {
    await conectarDB();

    await cargar(Nodo, 'nodos', leer('nodos.json'));
    await Nodo.collection.createIndex({ geometry: '2dsphere' });
    await cargar(PlanEmergencia, 'planes_emergencia', leer('planes_emergencia.json'));
    await cargar(Brigadista, 'brigadistas', brigadistasFicticios());

    const email = process.env.SEED_ADMIN_EMAIL;
    const password = process.env.SEED_ADMIN_PASSWORD;
    if (email && password) {
        let admin = await User.findOne({ email });
        if (!admin) {
            admin = new User({ email, name: 'Administrador Demo', rol: 'Administrador', dob: '2000-01-01' });
        }
        admin.password = password;
        admin.rol = 'Administrador';
        await admin.save();
        console.log(`Usuario administrador demo listo: ${email}`);
    } else {
        console.log('SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD no definidos: no se crea el admin demo');
    }

    await mongoose.disconnect();
})().catch(async (err) => {
    console.error(err);
    await mongoose.disconnect();
    process.exit(1);
});
