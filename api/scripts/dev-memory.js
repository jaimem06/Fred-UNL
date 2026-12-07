// Levanta la API con un MongoDB en memoria y los datos del campus, sin necesidad de Atlas.
// Uso: npm run dev:memory   -> admin demo: admin@fredunl.demo / demo1234
const fs = require('fs');
const path = require('path');
const { MongoMemoryServer } = require('mongodb-memory-server');
const mongoose = require('mongoose');
const { EJSON } = mongoose.mongo.BSON;

(async () => {
    const mongod = await MongoMemoryServer.create();
    process.env.mongo_URL = mongod.getUri('fredunl');
    process.env.JWT_SECRET = process.env.JWT_SECRET || 'solo-para-desarrollo-local';

    // Datos iniciales
    await mongoose.connect(process.env.mongo_URL);
    require('../models/user');
    const leer = (f) => EJSON.parse(fs.readFileSync(path.join(__dirname, '..', 'seed', f), 'utf8'), { relaxed: false });
    await require('../models/nodo').collection.insertMany(leer('nodos.json'));
    await require('../models/plan_emergencia').collection.insertMany(leer('planes_emergencia.json'));
    await require('../models/brigadista').insertMany(require('../seed/brigadistas').brigadistasFicticios());
    await mongoose.model('User').create({
        name: 'Administrador Demo', email: 'admin@fredunl.demo', password: 'demo1234', rol: 'Administrador', dob: '2000-01-01',
    });
    await mongoose.disconnect();
    console.log('MongoDB en memoria listo. Admin demo: admin@fredunl.demo / demo1234');

    require('../index');
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
