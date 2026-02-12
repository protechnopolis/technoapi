const express = require('express');
const crypto = require('crypto'); // Importation du module crypto
const router = express.Router();

router.get('/', (req, res) => {
    // Récupérer le texte à hasher à partir des paramètres de la requête
    const text = req.query.text;

    if (!text) {
        return res.status(400).json({ error: 'Veuillez fournir un texte via le paramètre "text".' });
    }

    // Générer un hash SHA-256 du texte
    const hash = crypto.createHash('sha256').update(text).digest('hex');

    // Retourner le hash en réponse JSON
    res.json({ text, hash });
});

module.exports = router;
