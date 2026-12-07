const mongoose = require('mongoose');

async function conectarDB(uri = process.env.mongo_URL) {
    await mongoose.connect(uri, { serverSelectionTimeoutMS: 15000 });
    console.log('Conexión exitosa a la base de datos');
}

module.exports = { conectarDB };
