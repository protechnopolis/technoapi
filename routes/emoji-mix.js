const express = require('express');
const axios = require('axios');
const router = express.Router();

router.get('/', async (req, res) => {
    // Récupérer les paramètres 'emoji1' et 'emoji2' depuis la requête
    const { emoji1, emoji2, size } = req.query;

    // Vérifiez si les emojis sont fournis
    if (!emoji1 || !emoji2) {
        return res.status(400).json({ error: "Veuillez fournir deux emojis." });
    }

    // Définir la taille par défaut à 200 si ce n'est pas spécifié
    const sizeParam = size ? Math.min(Math.max(Number(size), 16), 512) : 200;

    try {
        // Convertir les emojis en codepoints
        const emoji1CodePoint = encodeURIComponent(emoji1);
        const emoji2CodePoint = encodeURIComponent(emoji2);

        // Construire l'URL de l'image mixée
        const mixUrl = `https://emojik.vercel.app/s/${emoji1CodePoint}_${emoji2CodePoint}?size=${sizeParam}`;

        // Effectuer une requête pour récupérer l'image de l'API
        const imageResponse = await axios.get(mixUrl, { responseType: 'arraybuffer' });

        // Définir les en-têtes pour l'image
        res.set('Content-Type', 'image/png');
        res.set('Content-Length', imageResponse.data.length);

        // Renvoyer l'image dans la réponse
        res.send(imageResponse.data);

    } catch (error) {
        // En cas d'erreur, renvoyer une réponse d'erreur
        res.status(500).json({ error: "Erreur lors de la génération du mix d'emojis." });
    }
});

module.exports = router;
