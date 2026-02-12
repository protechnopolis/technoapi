const express = require('express');
const axios = require('axios');
const router = express.Router();

// Votre token d'authentification Bearer pour l'API de Blagues
const { joketoken: BEARER_TOKEN } = require('../config.json');

// Types de blagues disponibles
const jokeTypes = ['global', 'dev', 'dark', 'limit', 'beauf', 'blondes'];

router.get('/', async (req, res) => {
    const { type } = req.query; // Récupère le type de blague via la query string (optionnel)

    try {
        let jokeUrl = 'https://www.blagues-api.fr/api/random'; // Par défaut, une blague aléatoire
        
        // Si un type est spécifié et est valide, utiliser ce type
        if (type && jokeTypes.includes(type)) {
            jokeUrl = `https://www.blagues-api.fr/api/type/${type}/random`;
        } else if (type) {
            // Si le type est invalide, renvoyer un message d'erreur avec la liste des types valides
            return res.status(400).json({
                error: `Type de blague invalide. Voici les types disponibles : ${jokeTypes.join(', ')}.`
            });
        }

        // Faire la requête à l'API de Blagues
        const response = await axios.get(jokeUrl, {
            headers: {
                'Authorization': `Bearer ${BEARER_TOKEN}`
            }
        });

        const jokeData = response.data;

        // Renvoyer la blague et la réponse
        res.json({
            type: type || 'random', // Si aucun type n'est donné, on affiche "random"
            joke: jokeData.joke,
            answer: jokeData.answer || 'Pas de réponse.'
        });

    } catch (error) {
        // En cas d'erreur, envoyer un message d'erreur
        res.status(500).json({ error: 'Erreur lors de la récupération de la blague.' });
    }
});

module.exports = router;
