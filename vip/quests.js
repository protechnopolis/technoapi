const express = require('express');
const fs = require('fs'); // Module pour lire les fichiers
const path = require('path'); // Module pour gérer les chemins
const router = express.Router();

router.get('/', (req, res) => {
    // Chemin vers le fichier quests.json
    const questsPath = path.join(__dirname, '../data/quests.json');

    // Lire le fichier quests.json
    fs.readFile(questsPath, 'utf8', (err, data) => {
        if (err) {
            // En cas d'erreur, retourner une réponse avec un statut 500
            console.error('Erreur lors de la lecture du fichier quests.json:', err);
            return res.status(500).json({ error: 'Impossible de lire le fichier quests.json' });
        }

        try {
            // Convertir le contenu du fichier en JSON
            const quests = JSON.parse(data);

            // Retourner le contenu du fichier en réponse JSON
            res.json(quests);
        } catch (parseError) {
            // En cas d'erreur de parsing, retourner une réponse avec un statut 500
            console.error('Erreur de conversion json:', parseError);
            res.status(500).json({ error: 'Erreur chez le fichier json.' });
        }
    });
});

module.exports = router;
