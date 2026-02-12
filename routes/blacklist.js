const express = require('express');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// Fonction pour vérifier si l'utilisateur est dans la blacklist
function getBlacklistEntry(userId, username) {
    const blacklistPath = path.resolve(__dirname, '../blacklist.json');

    try {
        const data = fs.readFileSync(blacklistPath, 'utf-8');
        const jsonData = JSON.parse(data);

        if (!jsonData.blacklist || !Array.isArray(jsonData.blacklist)) {
            console.error('Le fichier blacklist.json ne contient pas une clé "blacklist" avec un tableau.');
            return null;
        }

        return jsonData.blacklist.find(entry =>
            (userId && entry.user_id === userId) ||
            (username && entry.username === username)
        );
    } catch (error) {
        console.error('Erreur lors de la lecture ou du parsing du fichier blacklist.json:', error.message);
        return null;
    }
}

// Route pour vérifier si un utilisateur est blacklisté
router.get('/', (req, res) => {
    const userId = req.query.id;
    const username = req.query.username;

    if (!userId && !username) {
        return res.status(200).json({
            blacklisted: false,
            message: "Veuillez fournir un id ou un username."
        });
    }

    const blacklistEntry = getBlacklistEntry(userId, username);

    return res.status(200).json({
        blacklisted: !!blacklistEntry,
        ...(blacklistEntry && {
            reason: blacklistEntry.reason,
            date_added: blacklistEntry.date_added
        })
    });
});

module.exports = router;
