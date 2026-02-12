const express = require('express');
const { EpicFreeGames } = require('epic-free-games');
const router = express.Router();

// Configuration EpicFreeGames
const epicFreeGames = new EpicFreeGames({
    country: 'US', // Pays : à changer si nécessaire
    locale: 'en-US', // Langue : à changer si nécessaire
    includeAll: true // Inclut tous les jeux gratuits (actuels et à venir)
});

// Route principale
router.get('/', async (req, res) => {
    try {
        // Récupérer les jeux gratuits
        const gamesData = await epicFreeGames.getGames();

        // Structurer les données pour la réponse
        const currentGames = gamesData.currentGames.map(game => ({
            title: game.title,
            description: game.description,
            startDate: game.effectiveDate,
            endDate: game.promotions?.promotionalOffers[0]?.promotionalOffers[0]?.endDate || "Non spécifié",
            image: game.keyImages?.[0]?.url || "Aucune image disponible",
            productPage: `https://store.epicgames.com/p/${game.productSlug}`
        }));

        const nextGames = gamesData.nextGames.map(game => ({
            title: game.title,
            description: game.description,
            startDate: game.effectiveDate,
            image: game.keyImages?.[0]?.url || "Aucune image disponible",
            productPage: `https://store.epicgames.com/p/${game.productSlug}`
        }));

        // Retourner les données au client
        res.json({
            currentGames,
            nextGames
        });
    } catch (error) {
        console.error('Erreur lors de la récupération des jeux gratuits :', error.message);
        res.status(500).json({ error: "Impossible de récupérer les jeux gratuits." });
    }
});

module.exports = router;

