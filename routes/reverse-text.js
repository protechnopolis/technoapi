const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    // Récupérer le texte à partir des paramètres de requête
    const text = req.query.text;

    // Vérifier si le texte est fourni
    if (!text) {
        return res.status(400).json({ error: 'Veuillez fournir un texte en paramètre (exemple: ?text=Bonjour).' });
    }

    // Inverser le texte
    const reversedText = text.split('').reverse().join('');

    // Retourner le texte inversé en réponse
    res.json({ original: text, reversed: reversedText });
});

module.exports = router;
