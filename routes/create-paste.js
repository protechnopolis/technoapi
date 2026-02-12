const express = require('express');
const axios = require('axios');
const router = express.Router();

router.post('/', async (req, res) => {
    // Récupérer les paramètres 'title' et 'content' depuis la requête
    const { title, content } = req.query;

    // Vérifiez si les paramètres sont fournis
    if (!title || !content) {
        return res.status(400).json({ error: "Veuillez fournir un titre et un contenu." });
    }

    try {
        // Créer les données à envoyer à l'API de Paste.ee
        const pasteData = {
            description: "https://technodevelopments.eu",
            sections: [
                {
                    name: title,  // Utilisation de 'title' pour le nom de la section
                    syntax: "autodetect",
                    contents: content,
                },
            ],
        };

        // Effectuer la requête POST vers l'API de Paste.ee
        const pasteResponse = await axios.post('https://api.paste.ee/v1/pastes', pasteData, {
            headers: {
                'Content-Type': 'application/json',
                'X-Auth-Token': 'aNOaC4RNRP9M12x6Byn9Ndo7GAq2y79UF6AmyfMuZ',  // Remplacez par votre clé d'API
            },
        });

        // Vérifier si la réponse contient la propriété 'link'
        if (pasteResponse.data && pasteResponse.data.link) {
            // Renvoyer l'URL du paste créé
            res.json({
                message: "Paste créé avec succès.",
                pasteUrl: pasteResponse.data.link,
            });
        } else {
            return res.status(500).json({ error: "Erreur lors de la création du paste, pas de lien trouvé dans la réponse." });
        }

    } catch (error) {
        // Ne pas loguer l'erreur ici, simplement renvoyer une réponse d'erreur
        res.status(500).json({ error: "Erreur lors de la requête à l'API Paste.ee." });
    }
});

module.exports = router;
