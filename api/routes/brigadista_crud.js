const express = require('express');
const Brigadista = require('../models/brigadista');
const router = express.Router();
const { requireAdmin } = require('../Middlewares/AuthTokenRequired');

// Crear un nuevo brigadista
router.post('/register', requireAdmin, (req, res) => {
    const brigadista = new Brigadista(req.body);
    brigadista.save()
        .then(() => res.status(201).send(brigadista))
        .catch(error => res.status(400).send(error));
});

// Leer todos los brigadistas
router.get('/read_brigadista', (req, res) => {
    Brigadista.find()
        .then(brigadistas => res.send(brigadistas))
        .catch(error => res.status(500).send(error));
});

// Leer un brigadista por ID
router.get('/read_brigadista/:id', (req, res) => {
    Brigadista.findById(req.params.id)
        .then(brigadista => brigadista ? res.send(brigadista) : res.sendStatus(404))
        .catch(error => res.status(500).send(error));
});
// Leer un brigadista por area
router.get('/read_brigadista/area/:area', (req, res) => {
    Brigadista.find({ area: req.params.area })
        .then(brigadistas => brigadistas ? res.send(brigadistas) : res.sendStatus(404))
        .catch(error => res.status(500).send(error));
});

// Actualizar un brigadista por ID
router.put('/update/:id', requireAdmin, (req, res) => {
    Brigadista.findByIdAndUpdate(req.params.id, req.body, { new: true })
        .then(brigadista => brigadista ? res.send(brigadista) : res.sendStatus(404))
        .catch(error => res.status(500).send(error));
});

// Eliminar un brigadista por ID
router.delete('/delete/:id', requireAdmin, (req, res) => {
    Brigadista.findByIdAndDelete(req.params.id)
        .then(brigadista => brigadista ? res.send(brigadista) : res.sendStatus(404))
        .catch(error => res.status(500).send(error));
});

module.exports = router;