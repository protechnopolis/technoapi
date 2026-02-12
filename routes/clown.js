const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const axios = require('axios');
const path = require('path');
const router = express.Router();

const DISCORD_API_URL = 'https://discord.com/api/v10/users';
const { token: BOT_TOKEN } = require('../config.json');

// Fonction pour obtenir l'URL de l'avatar à partir d'un ID Discord
async function fetchDiscordAvatar(user) {
    try {
        const response = await axios.get(`${DISCORD_API_URL}/${user}`, {
            headers: { Authorization: `Bot ${BOT_TOKEN}` },
        });
        const avatarHash = response.data.avatar;
        if (avatarHash) {
            return `https://cdn.discordapp.com/avatars/${user}/${avatarHash}.png?size=256`;
        } else {
            return 'https://cdn.discordapp.com/embed/avatars/0.png';
        }
    } catch (error) {
        console.error(`Erreur lors de la récupération de l'avatar Discord pour l'utilisateur ${user}:`, error.message);
        return null;
    }
}

// Fonction pour charger une image à partir d'une URL
async function loadImageFromURL(url) {
    try {
        const response = await axios({
            url,
            responseType: 'arraybuffer',
        });
        const imageBuffer = Buffer.from(response.data);
        return await loadImage(imageBuffer);
    } catch (error) {
        console.error(`Erreur lors du chargement de l'image à partir de l'URL ${url}:`, error.message);
        return null;
    }
}

router.get('/', async (req, res) => {
    const { user } = req.query;

    // Vérification si le paramètre user est présent
    if (!user) {
        return res.status(400).send('Erreur: Le paramètre "user" est requis.');
    }

    // Taille de l'image finale
    const canvasWidth = 600;
    const canvasHeight = 300;

    const canvas = createCanvas(canvasWidth, canvasHeight);
    const ctx = canvas.getContext('2d');

    // Rendre le fond transparent
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    // Récupérer l'avatar de l'utilisateur
    const avatarURL = await fetchDiscordAvatar(user);
    if (!avatarURL) {
        return res.status(500).send('Erreur lors de la récupération de l\'avatar.');
    }

    const avatar = await loadImageFromURL(avatarURL);

    if (avatar) {
        // Calculer la taille et la position de l'avatar
        const avatarSize = canvasHeight * 0.6;  // L'avatar occupe 60 % de la hauteur du canvas
        const avatarX = (canvasHeight - avatarSize) / 2;  // Centré verticalement
        const avatarY = (canvasHeight - avatarSize) / 2;

        // Dessiner l'avatar avec des coins arrondis
        const cornerRadius = avatarSize * 0.1;  // Coins arrondis à 10 % de la taille de l'avatar
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(avatarX + cornerRadius, avatarY);
        ctx.arcTo(avatarX + avatarSize, avatarY, avatarX + avatarSize, avatarY + avatarSize, cornerRadius);
        ctx.arcTo(avatarX + avatarSize, avatarY + avatarSize, avatarX, avatarY + avatarSize, cornerRadius);
        ctx.arcTo(avatarX, avatarY + avatarSize, avatarX, avatarY, cornerRadius);
        ctx.arcTo(avatarX, avatarY, avatarX + avatarSize, avatarY, cornerRadius);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(avatar, avatarX, avatarY, avatarSize, avatarSize);
        ctx.restore();

        // Dessiner la flèche pointant vers l'avatar
        ctx.beginPath();
        ctx.moveTo(avatarX + avatarSize + 20, avatarY + avatarSize / 2);  // Départ de la flèche à droite de l'avatar
        ctx.lineTo(avatarX + avatarSize + 120, avatarY + avatarSize / 2); // Longueur de la flèche
        ctx.lineTo(avatarX + avatarSize + 110, avatarY + avatarSize / 2 - 10); // Pointe de la flèche vers le haut
        ctx.moveTo(avatarX + avatarSize + 120, avatarY + avatarSize / 2); 
        ctx.lineTo(avatarX + avatarSize + 110, avatarY + avatarSize / 2 + 10); // Pointe de la flèche vers le bas
        ctx.strokeStyle = '#000000'; // Couleur de la flèche (noire)
        ctx.lineWidth = 4;  // Épaisseur de la flèche
        ctx.stroke();

        // Ajouter le texte "clown"
        ctx.font = 'bold 32px Arial';
        ctx.fillStyle = '#FF0000';  // Couleur du texte (rouge)
        ctx.fillText('clown', avatarX + avatarSize + 130, avatarY + avatarSize / 2 + 10); // Position du texte
    } else {
        return res.status(500).send('Erreur lors du chargement de l\'avatar.');
    }

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
