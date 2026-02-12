const express = require('express');
const axios = require('axios');
const router = express.Router();

// Votre token d'authentification pour l'API ipinfo.io
const IPINFO_TOKEN = 'c23b59951c611f';

// Route pour récupérer les informations sur l'adresse IP
router.get('/', async (req, res) => {
    const { ip } = req.query; // Optionnel : récupérer l'adresse IP via la query string

    try {
        // URL de l'API ipinfo.io
        let ipInfoUrl = `https://ipinfo.io/json?token=${IPINFO_TOKEN}`;

        // Si une adresse IP est spécifiée dans les paramètres de la requête
        if (ip) {
            ipInfoUrl = `https://ipinfo.io/${ip}/json?token=${IPINFO_TOKEN}`;
        }

        // Faire la requête à l'API ipinfo.io
        const response = await axios.get(ipInfoUrl);

        // Renvoyer les informations récupérées
        res.json(response.data);
    } catch (error) {
        // En cas d'erreur, envoyer un message d'erreur
        res.status(500).json({ error: 'Erreur lors de la récupération des informations IP.' });
    }
});

module.exports = router;
