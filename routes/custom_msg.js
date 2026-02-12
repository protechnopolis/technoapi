const express = require('express');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');
const router = express.Router();

const DISCORD_API_URL = 'https://discord.com/api/v10/users';
const { token: TOKEN } = require('../config.json');

// Fonction pour récupérer les informations de l'utilisateur Discord
async function getUserInfo(id) {
    try {
        const response = await axios.get(`${DISCORD_API_URL}/${id}`, {
            headers: {
                Authorization: `Bot ${TOKEN}`
            }
        });
        return response.data;
    } catch (error) {
        console.error('Erreur lors de la récupération des informations utilisateur Discord:', error.message);
        return null;
    }
}

// Fonction pour gérer le retour à la ligne du texte
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let lines = [];

    for (let n = 0; n < words.length; n++) {
        const testLine = line + words[n] + ' ';
        const metrics = ctx.measureText(testLine);
        const testWidth = metrics.width;

        if (testWidth > maxWidth && n > 0) {
            lines.push({ text: line, y: y });
            line = words[n] + ' ';
            y += lineHeight;
        } else {
            line = testLine;
        }
    }
    lines.push({ text: line, y: y });
    return lines;
}

router.get('/', async (req, res) => {
    const { id, message = 'Ceci est un faux message.' } = req.query;

    if (!id) {
        return res.status(400).send('ID utilisateur Discord requis.');
    }

    const userInfo = await getUserInfo(id);
    if (!userInfo) {
        return res.status(500).send('Erreur lors de la récupération des informations utilisateur.');
    }

    const { username, avatar } = userInfo;
    const avatarUrl = `https://cdn.discordapp.com/avatars/${id}/${avatar}.png`;
    const width = 600;
    const height = 220;  // Hauteur ajustée pour permettre plusieurs lignes
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Fond de l'image
    ctx.fillStyle = '#36393F'; // Couleur de fond Discord
    ctx.fillRect(0, 0, width, height);

    // Charger et afficher l'avatar rond avec une taille plus petite
    try {
        const avatarImage = await loadImage(avatarUrl);
        const avatarX = 20;
        const avatarY = 20;
        const avatarSize = 40;  // Taille réduite de l'avatar
        
        // Création d'un masque circulaire
        ctx.save();
        ctx.beginPath();
        ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();

        // Dessiner l'image de l'avatar à l'intérieur du masque
        ctx.drawImage(avatarImage, avatarX, avatarY, avatarSize, avatarSize);

        ctx.restore();
    } catch (error) {
        console.error('Erreur lors du chargement de l\'avatar:', error.message);
    }

    // Afficher le nom d'utilisateur avec une police plus grande et plus grasse
    ctx.font = '18px Arial Bold';  // Augmentation de la taille et ajout de gras
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(username, 80, 40);  // Ajusté en fonction de la taille de l'avatar

    // Calculer la position de l'heure pour éviter le chevauchement avec le pseudo
    const pseudoWidth = ctx.measureText(username).width;
    const spaceBetween = 10; // Espace constant entre le pseudo et l'heure
    const timeX = 80 + pseudoWidth + spaceBetween;
    
    // Afficher l'heure sans chevauchement avec le pseudo
    ctx.font = '14px Arial';
    ctx.fillStyle = '#72767D';
    ctx.fillText('Aujourd\'hui à 17:26', timeX, 40);

    // Afficher le message avec un espacement réduit par rapport au pseudo
    ctx.font = '16px Arial';
    ctx.fillStyle = '#FFFFFF';
    const maxWidth = width - 100;
    const lineHeight = 20;
    const startY = 60;  // Début du texte légèrement remonté pour moins d'espace
    const lines = wrapText(ctx, message, 80, startY, maxWidth, lineHeight);

    lines.forEach(line => {
        ctx.fillText(line.text, 80, line.y);
    });

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
