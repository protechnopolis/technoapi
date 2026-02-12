const express = require('express');
const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const router = express.Router();

// Chemin vers le fichier CSV
const csvFilePath = path.join(__dirname, '../../data/restorecord/RestoreCord2024.csv');

// Route pour récupérer l'IP et la date à partir de l'ID Discord
router.get('/', (req, res) => {
    const discordid = req.query.discordid;

    if (!discordid) {
        return res.status(400).json({ error: 'Veuillez fournir un ID Discord en paramètre (exemple: ?discordid=806709058698346526).' });
    }

    let found = false;

    fs.createReadStream(csvFilePath)
        .pipe(csv())
        .on('data', (row) => {
            if (row.discordid === discordid) {
                found = true;
                res.json({ ip: row.ipaddress, date: row.date });
            }
        })
        .on('end', () => {
            if (!found) {
                res.status(404).json({ error: 'ID Discord non trouvé.' });
            }
        })
        .on('error', (err) => {
            console.error('Erreur de lecture du fichier CSV:', err);
            res.status(500).json({ error: 'Erreur interne du serveur.' });
        });
});

module.exports = router;
