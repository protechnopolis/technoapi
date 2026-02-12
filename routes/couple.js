const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const axios = require('axios');
const sharp = require('sharp');
const router = express.Router();

const DISCORD_API_URL = 'https://discord.com/api/v10/users';
const { token: BOT_TOKEN } = require('../config.json');

// Fonction pour obtenir l'URL de l'avatar à partir d'un ID Discord
async function fetchDiscordAvatar(userID) {
    try {
        const response = await axios.get(`${DISCORD_API_URL}/${userID}`, {
            headers: { Authorization: `Bot ${BOT_TOKEN}` },
        });
        const avatarHash = response.data.avatar;
        if (avatarHash) {
            return `https://cdn.discordapp.com/avatars/${userID}/${avatarHash}.png?size=256`;
        } else {
            return 'https://cdn.discordapp.com/embed/avatars/0.png';
        }
    } catch (error) {
        console.error(`Erreur lors de la récupération de l'avatar Discord pour l'ID ${userID}:`, error.message);
        return 'https://cdn.discordapp.com/embed/avatars/0.png';
    }
}

// Fonction pour charger une image à partir d'une URL et la convertir en PNG si nécessaire
async function loadImageFromURL(url) {
    try {
        const response = await axios({
            url,
            responseType: 'arraybuffer',
        });
        const imageBuffer = Buffer.from(response.data);
        const pngBuffer = await sharp(imageBuffer).png().toBuffer();
        return await loadImage(pngBuffer);
    } catch (error) {
        console.error(`Erreur lors du chargement de l'image à partir de l'URL ${url}:`, error.message);
        return null;
    }
}

// Fonction pour arrondir les coins
function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
    ctx.clip();
}

router.get('/', async (req, res) => {
    const { user1, user2 } = req.query;

    const width = 700;  // Largeur de l'image
    const height = 200;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Remplissage du fond avec un fond transparent
    ctx.clearRect(0, 0, width, height);

    const avatarSize = height; // Les avatars ont la même hauteur que l'image
    const cornerRadius = 30; // Rayon pour les coins arrondis

    // Récupérer les avatars des deux utilisateurs
    const avatar1URL = await fetchDiscordAvatar(user1);
    const avatar2URL = await fetchDiscordAvatar(user2);

    // Charger les avatars en utilisant la fonction loadImageFromURL
    const avatar1 = await loadImageFromURL(avatar1URL);
    const avatar2 = await loadImageFromURL(avatar2URL);

    if (avatar1 && avatar2) {
        // Dessiner l'avatar 1 avec coins arrondis
        ctx.save();
        roundRect(ctx, 0, 0, avatarSize, avatarSize, cornerRadius);
        ctx.drawImage(avatar1, 0, 0, avatarSize, avatarSize);
        ctx.restore();

        // Dessiner l'avatar 2 avec coins arrondis
        ctx.save();
        roundRect(ctx, width - avatarSize, 0, avatarSize, avatarSize, cornerRadius);
        ctx.drawImage(avatar2, width - avatarSize, 0, avatarSize, avatarSize);
        ctx.restore();
    } else {
        console.error('Les avatars n\'ont pas pu être chargés.');
    }

    // Charger et dessiner l'image du cœur au centre avec la même hauteur que l'image
    const heartURL = 'https://cdn.pixabay.com/photo/2016/02/04/11/57/heart-1179054_1280.png';
    const heart = await loadImageFromURL(heartURL);
    const heartWidth = height; // Largeur égale à la hauteur de l'image
    ctx.drawImage(heart, (width - heartWidth) / 2, 0, heartWidth, height);

    // Retourner l'image générée avec un fond transparent
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
