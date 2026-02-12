const express = require('express');
const { v4: uuidv4 } = require('uuid'); // Importation de la fonction de génération d'UUID
const router = express.Router();

router.get('/', (req, res) => {
    // Générer un nouvel UUID
    const newUuid = uuidv4();

    // Retourner l'UUID généré en réponse JSON
    res.json({ uuid: newUuid });
});

module.exports = router;
