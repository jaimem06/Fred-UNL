// Exporta la BD a JSON (Extended JSON, conserva ObjectId).
//  - backup/  : copia completa de todas las colecciones (en .gitignore, NO se publica)
//  - seed/    : solo datos públicos del campus (nodos y plan de emergencia)
// Uso: node scripts/export-db.js
const fs = require('fs');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });
const { MongoClient } = require('mongoose').mongo;
const { EJSON } = require('mongoose').mongo.BSON;

const PUBLIC_COLLECTIONS = ['nodos', 'planes_emergencia'];

(async () => {
  const client = new MongoClient(process.env.mongo_URL, { serverSelectionTimeoutMS: 15000 });
  const root = path.join(__dirname, '..');
  const backupDir = path.join(root, 'backup');
  const seedDir = path.join(root, 'seed');
  fs.mkdirSync(backupDir, { recursive: true });
  fs.mkdirSync(seedDir, { recursive: true });
  try {
    await client.connect();
    const db = client.db();
    for (const { name } of await db.listCollections().toArray()) {
      const docs = await db.collection(name).find().toArray();
      const json = EJSON.stringify(docs, null, 2, { relaxed: false });
      fs.writeFileSync(path.join(backupDir, `${name}.json`), json);
      if (PUBLIC_COLLECTIONS.includes(name)) {
        fs.writeFileSync(path.join(seedDir, `${name}.json`), json);
      }
      console.log(`${name}: ${docs.length} docs exportados`);
    }
  } finally {
    await client.close();
  }
})();
