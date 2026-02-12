const express = require('express');
const router = express.Router();

// Dictionnaire des lettres avec des émojis correspondants
const emojiMap = {
    'a': '🇦',
    'b': '🇧',
    'c': '🇨',
    'd': '🇩',
    'e': '🇪',
    'f': '🇫',
    'g': '🇬',
    'h': '🇭',
    'i': '🇮',
    'j': '🇯',
    'k': '🇰',
    'l': '🇱',
    'm': '🇲',
    'n': '🇳',
    'o': '🇴',
    'p': '🇵',
    'q': '🇶',
    'r': '🇷',
    's': '🇸',
    't': '🇹',
    'u': '🇺',
    'v': '🇻',
    'w': '🇼',
    'x': '🇽',
    'y': '🇾',
    'z': '🇿',
    ' ': ' '  // L'espace reste un espace
};

// Fonction pour convertir le texte en texte avec des émojis
const textToEmoji = (text) => {
    return text.toLowerCase().split('').map(char => emojiMap[char] || char).join(' ');
};

router.get('/', (req, res) => {
    const { text } = req.query; // Récupère le texte envoyé en paramètre de la requête

    // Vérifier si un texte est fourni
    if (!text) {
        return res.status(400).json({ error: "Veuillez fournir du texte à convertir." });
    }

    // Convertir le texte en emoji
    const emojiText = textToEmoji(text);

    // Retourner le texte avec émojis
    res.json({ original: text, emoji: emojiText });
});

module.exports = router;
