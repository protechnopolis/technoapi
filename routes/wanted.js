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

    // Charger l'image de fond depuis le chemin local
    const backgroundPath = path.join(__dirname, '../data/wanted.jpg');
    const background = await loadImage(backgroundPath);

    if (!background) {
        return res.status(500).send('Erreur lors du chargement de l\'image de fond.');
    }

    const width = background.width;
    const height = background.height;

    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Dessiner l'image de fond
    ctx.drawImage(background, 0, 0, width, height);

    // Récupérer l'avatar de l'utilisateur
    const avatarURL = await fetchDiscordAvatar(user);
    if (!avatarURL) {
        return res.status(500).send('Erreur lors de la récupération de l\'avatar.');
    }

    const avatar = await loadImageFromURL(avatarURL);

    if (avatar) {
        // Calculer la taille de l'avatar (50% de la hauteur de l'image de fond)
        const avatarSize = height * 0.50;

        // Calculer les positions pour centrer l'avatar horizontalement
        // et décaler verticalement encore plus bas
        const avatarX = (width - avatarSize) / 2;
        const avatarY = (height - avatarSize) / 2 + (height * 0.10); // Décalage de 10% de la hauteur totale vers le bas
        const cornerRadius = avatarSize * 0.1; // Rayon pour arrondir les coins (10% de la taille de l'avatar)

        // Dessiner l'avatar centré et décalé vers le bas (avec coins arrondis)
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
    } else {
        return res.status(500).send('Erreur lors du chargement de l\'avatar.');
    }

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
