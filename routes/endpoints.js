const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// Route pour renvoyer le contenu de ../endpoints.json
router.get('/', (req, res) => {
    const filePath = path.join(__dirname, '../endpoints.json');  // Chemin du fichier JSON

    // Lire le fichier JSON
    fs.readFile(filePath, 'utf8', (err, data) => {
        if (err) {
            // Si une erreur survient, renvoyer un message d'erreur
            return res.status(500).json({ error: 'Erreur lors de la lecture du fichier.' });
        }

        try {
            // Parse le contenu JSON et l'envoie en réponse
            const jsonData = JSON.parse(data);
            res.json(jsonData);  // Envoie le contenu du fichier JSON
        } catch (parseError) {
            // Si une erreur de parsing survient, renvoyer une erreur
            res.status(500).json({ error: 'Erreur lors du parsing du fichier JSON.' });
        }
    });
});

module.exports = router;
