const express = require('express');
const { translate } = require('traduction');
const router = express.Router();

router.get('/', async (req, res) => {
    const { text, lang } = req.query;

    if (!text || !lang) {
        return res.status(400).json({
            error: 'Veuillez fournir les paramètres "text" et "lang" (exemple: ?text=Bonjour&lang=en).',
        });
    }

    try {
        const translatedText = await translate(text, 'fr', lang);
        res.json({
            original: text,
            traduction: translatedText,
            langue_cible: lang,
        });
    } catch (error) {
        res.status(500).json({
            error: 'Erreur interne du serveur.',
            details: error.message,
        });
    }
});

module.exports = router; // Export correct
