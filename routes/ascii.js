const express = require('express');
const figlet = require('figlet'); // Importation de figlet
const router = express.Router();

// Route pour générer de l'ASCII à partir d'un texte
router.get('/', (req, res) => {
    // Récupérer le texte à partir des paramètres de requête
    const text = req.query.text;

    // Vérifier si le texte est fourni
    if (!text) {
        return res.status(400).json({ error: 'Veuillez fournir un texte en paramètre (exemple: ?text=Bonjour).' });
    }

    // Générer l'ASCII avec figlet
    figlet(text, (err, asciiArt) => {
        if (err) {
            console.error('Erreur lors de la génération de l\'ASCII:', err);
            return res.status(500).json({ error: 'Erreur interne du serveur.' });
        }

        // Retourner l'ASCII en réponse
        res.json({ ascii: asciiArt });
    });
});

module.exports = router;
