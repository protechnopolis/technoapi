const express = require('express');
const { ICONS, AchievementCreator } = require('mc-achievements');
const router = express.Router();

router.get('/', async (req, res) => {
    // Récupération des paramètres de la requête
    const { text, icon, title } = req.query;

    // Vérifier si le texte est fourni
    if (!text) {
        return res.status(400).json({ error: "Veuillez fournir un texte." });
    }

    // Vérifier si le texte ou le titre sont plus longs que 28 caractères
    if (text.length > 28) {
        return res.status(400).json({ error: "Le texte ne peut pas dépasser 28 caractères." });
    }

    if (title && title.length > 28) {
        return res.status(400).json({ error: "Le titre ne peut pas dépasser 28 caractères." });
    }

    // Vérifier si l'icône est fournie et valide
    if (!icon || !ICONS[icon]) {
        return res.status(400).json({ error: "Icône invalide ou manquante." });
    }

    // Vérifier si le titre est fourni, sinon utiliser 'Achievement Get!' par défaut
    const achievementTitle = title || "Achievement Get!";

    try {
        // Créer l'achievement avec l'icône, le titre et le texte fournis
        const buffer = await AchievementCreator.create(ICONS[icon], achievementTitle, text);

        // Renvoyer l'image de l'achievement
        res.setHeader('Content-Type', 'image/png');
        res.send(buffer);

    } catch (error) {
        console.error('Erreur lors de la génération de l\'achievement:', error.message);
        res.status(500).json({ error: "Erreur lors de la génération de l'achievement." });
    }
});

module.exports = router;
