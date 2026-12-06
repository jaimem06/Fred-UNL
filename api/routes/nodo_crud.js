const express = require('express');
const router = express.Router();
const Nodo = require('../models/nodo');
const Haversine = require('../utils/haversine');
const { invalidarGrafo } = require('../utils/crear_grafo');
const { requireAdmin } = require('../Middlewares/AuthTokenRequired');

const escaparRegex = (texto) => texto.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Crear un nuevo nodo
router.post('/', requireAdmin, async (req, res) => {
  const { properties, geometry } = req.body || {};
  if (!properties || !properties.nombre || !geometry || !Array.isArray(geometry.coordinates)) {
    return res.status(400).json({ error: 'Faltan properties.nombre o geometry.coordinates' });
  }
  properties.conexiones = [];

  if (await Nodo.findOne({ 'properties.nombre': properties.nombre })) {
    return res.status(400).json({ error: 'Ya existe un nodo con el mismo nombre.' });
  }
  if (await Nodo.findOne({ 'geometry.coordinates': geometry.coordinates })) {
    return res.status(400).json({ error: 'Ya existe un nodo con las mismas coordenadas.' });
  }

  const nodo = await Nodo.create({ type: 'Feature', properties, geometry });
  invalidarGrafo();
  res.status(201).json(nodo);
});

// Leer todos los nodos
router.get('/read_nodos', async (req, res) => {
  res.json(await Nodo.find());
});

// Buscar nodos por nombre, tipo o facultad
router.get('/buscar_nodos/:query', async (req, res) => {
  const regex = new RegExp(escaparRegex(req.params.query), 'i');
  const nodos = await Nodo.find({
    $or: [
      { 'properties.nombre': regex },
      { 'properties.tipo': regex },
      { 'properties.facultad': regex }
    ]
  });

  if (nodos.length === 0) {
    return res.status(404).json({ message: 'No se encontraron nodos con la consulta proporcionada.' });
  }
  res.json(nodos);
});

// Actualizar un nodo por ID (recalcula distancias y renombra conexiones inversas)
router.put('/update_nodo/:id', requireAdmin, async (req, res) => {
  const { nombre, facultad, tipo, geometry } = req.body || {};
  const nodo = await Nodo.findById(req.params.id);
  if (!nodo) {
    return res.status(404).json({ message: 'No se encontró un nodo con el ID proporcionado.' });
  }

  const nombreAnterior = nodo.properties.nombre;
  if (nombre && nombre !== nombreAnterior && await Nodo.findOne({ 'properties.nombre': nombre })) {
    return res.status(400).json({ message: 'Ya existe un nodo con ese nombre.' });
  }

  if (nombre) nodo.properties.nombre = nombre;
  if (facultad !== undefined) nodo.properties.facultad = facultad;
  if (tipo) nodo.properties.tipo = tipo;
  if (geometry && Array.isArray(geometry.coordinates)) nodo.geometry = geometry;

  for (const conexion of nodo.properties.conexiones) {
    const nodoConectado = await Nodo.findOne({ 'properties.nombre': conexion.nodo });
    if (!nodoConectado) continue;

    const distancia = Haversine(nodo, nodoConectado);
    conexion.distancia = distancia;

    const conexionInversa = nodoConectado.properties.conexiones.find((c) => c.nodo === nombreAnterior);
    if (conexionInversa) {
      conexionInversa.distancia = distancia;
      conexionInversa.nodo = nodo.properties.nombre;
      await nodoConectado.save();
    }
  }

  await nodo.save();
  invalidarGrafo();
  res.json(nodo);
});

// Eliminar un nodo por coordenadas (y sus conexiones en otros nodos)
router.delete('/delete_nodo', requireAdmin, async (req, res) => {
  const coordinates = req.body && req.body.coordinates;
  const nodo = await Nodo.findOne({ 'geometry.coordinates': coordinates });
  if (!nodo) {
    return res.status(404).json({ message: 'Nodo no encontrado' });
  }

  await Nodo.updateMany(
    { 'properties.conexiones.nodo': nodo.properties.nombre },
    { $pull: { 'properties.conexiones': { nodo: nodo.properties.nombre } } }
  );
  await Nodo.deleteOne({ _id: nodo._id });
  invalidarGrafo();
  res.json(nodo);
});

// Conectar dos nodos (en ambos sentidos) con su distancia Haversine
router.post('/create_conexion', requireAdmin, async (req, res) => {
  const { nombreNodoA, nombreNodoB } = req.body || {};
  if (!nombreNodoA || !nombreNodoB || nombreNodoA === nombreNodoB) {
    return res.status(400).json({ message: 'Debes indicar dos nodos distintos.' });
  }

  const nodoA = await Nodo.findOne({ 'properties.nombre': nombreNodoA });
  const nodoB = await Nodo.findOne({ 'properties.nombre': nombreNodoB });
  if (!nodoA || !nodoB) {
    return res.status(404).json({ message: 'No se encontró uno o ambos nodos.' });
  }

  const aTieneB = nodoA.properties.conexiones.some((c) => c.nodo === nombreNodoB);
  const bTieneA = nodoB.properties.conexiones.some((c) => c.nodo === nombreNodoA);
  if (aTieneB && bTieneA) {
    return res.status(400).json({ message: 'Los nodos ya están conectados.' });
  }

  const distancia = Haversine(nodoA, nodoB);
  if (!aTieneB) nodoA.properties.conexiones.push({ nodo: nombreNodoB, distancia });
  if (!bTieneA) nodoB.properties.conexiones.push({ nodo: nombreNodoA, distancia });

  await nodoA.save();
  await nodoB.save();
  invalidarGrafo();
  res.json({ nodoA, nodoB });
});

module.exports = router;
