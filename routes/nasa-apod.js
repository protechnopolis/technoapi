const express = require('express');
const axios = require('axios');
const router = express.Router();

// Clé API de la NASA
const NASA_API_KEY = 'cVqOuVKUmP9w1WmDCec4qna29lOIhIqSqKXbdR32';

// Route principale
router.get('/', async (req, res) => {
    try {
        // Faire une requête à l'API NASA APOD
        const response = await axios.get(`https://api.nasa.gov/planetary/apod?api_key=${NASA_API_KEY}`);
        
        // Retourner les données reçues au client
        res.json(response.data);
    } catch (error) {
        console.error('Erreur lors de la requête à l\'API NASA:', error.message);
        res.status(500).json({ error: "Impossible de récupérer les données de la NASA." });
    }
});

module.exports = router;
