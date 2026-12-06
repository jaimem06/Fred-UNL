// Diagnóstico de solo lectura: lista las colecciones, cuenta documentos y muestra los índices.
// Uso: node scripts/inspect-db.js   (lee mongo_URL de api/.env)
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const { MongoClient } = require('mongoose').mongo;

(async () => {
  const uri = process.env.mongo_URL;
  if (!uri) {
    console.error('Falta mongo_URL en el entorno');
    process.exit(1);
  }
  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 15000 });
  try {
    await client.connect();
    const db = client.db();
    console.log(`Conectado. Base de datos: ${db.databaseName}`);
    const cols = await db.listCollections().toArray();
    for (const c of cols) {
      const col = db.collection(c.name);
      const count = await col.countDocuments();
      const idx = (await col.indexes()).map((i) => JSON.stringify(i.key)).join(', ');
      console.log(`- ${c.name}: ${count} docs | índices: ${idx}`);
    }
  } catch (err) {
    console.error(`No se pudo conectar: ${err.name}: ${err.message}`);
    process.exitCode = 1;
  } finally {
    await client.close();
  }
})();
