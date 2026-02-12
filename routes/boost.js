const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
const router = express.Router();

router.get('/', async (req, res) => {
    const { pseudo = '! protechnopolis', repeat = 1 } = req.query;
    const message = 'vient de booster le serveur !';  // Message fixe
    const timeText = 'Aujourd\'hui à 17:18';

    // Charger le logo de boost
    const boostIconPath = path.join(__dirname, '../data/boost.png');
    const boostIcon = await loadImage(boostIconPath);

    // Calculer les dimensions dynamiques
    const baseHeight = 50; // Hauteur de chaque ligne de message
    const padding = 20; // Espacement entre les bords
    const iconSize = 20; // Taille de l'icône

    // Créer un canvas large pour les pseudos longs
    const canvasWidth = Math.max(600, padding * 2 + 50 + boostIcon.width + 10 + pseudo.length * 10 + message.length * 8 + 60);
    const canvasHeight = baseHeight * repeat + padding * 2;
    const canvas = createCanvas(canvasWidth, canvasHeight);
    const ctx = canvas.getContext('2d');

    // Fond de l'image
    ctx.fillStyle = '#36393F'; // Couleur de fond Discord
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Répéter les messages de boost
    for (let i = 0; i < repeat; i++) {
        const textY = padding + baseHeight / 2 + i * baseHeight;

        // Dessiner l'icône de boost, centré verticalement avec le texte
        const iconY = textY - (iconSize / 2) - 4;  // Ajustement pour centrer parfaitement
        ctx.drawImage(boostIcon, padding, iconY, iconSize, iconSize);

        // Dessiner le pseudo en plus grand (non-gras)
        ctx.font = '18px Arial'; // Taille plus grande pour le pseudo
        ctx.fillStyle = '#B48EFC'; // Couleur rose/violet utilisée dans le boost
        ctx.fillText(pseudo, padding + iconSize + 10, textY);

        // Dessiner le message en texte normal
        const pseudoWidth = ctx.measureText(pseudo).width;
        const messageX = padding + iconSize + 10 + pseudoWidth + 2; // Rapprocher davantage l'heure
        ctx.font = '16px Arial';
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(message, messageX, textY);

        // Dessiner l'heure en plus petit
        const messageWidth = ctx.measureText(message).width;
        ctx.font = '14px Arial'; // Taille plus petite pour l'heure
        ctx.fillStyle = '#72767D';
        ctx.fillText(timeText, messageX + messageWidth + 5, textY); // Réduction maximale de l'espace
    }

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
