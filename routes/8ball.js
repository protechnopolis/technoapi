const express = require('express');
const router = express.Router();

// Liste élargie de réponses pour le 8ball
const responses = [
    "Oui, certainement.",
    "Non, absolument pas.",
    "Peut-être.",
    "Je ne sais pas, essaye encore.",
    "Les astres disent que oui.",
    "Les astres disent que non.",
    "C'est très probable.",
    "C'est peu probable.",
    "Demande à nouveau plus tard.",
    "Sans aucun doute.",
    "Concentre-toi et pose la question encore.",
    "Impossible à dire maintenant.",
    "Tu ne veux pas connaître la réponse.",
    "C'est une excellente idée.",
    "Je n'en suis pas si sûr.",
    "Les signes pointent vers oui.",
    "Les signes pointent vers non.",
    "Je pense que oui.",
    "Je pense que non.",
    "C'est ton destin.",
    "C'est hors de question.",
    "Pourquoi pas ?",
    "Pas maintenant, mais plus tard.",
    "Certainement pas."
];

// Route principale `/` pour le 8ball
router.get('/', (req, res) => {
    // Sélectionner une réponse aléatoire
    const randomResponse = responses[Math.floor(Math.random() * responses.length)];
    // Retourner la réponse en JSON
    res.json({ response: randomResponse });
});

module.exports = router;

