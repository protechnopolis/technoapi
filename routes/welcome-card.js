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
            return `https://cdn.discordapp.com/avatars/${userID}/${avatarHash}.png`;
        } else {
            return 'https://cdn.discordapp.com/embed/avatars/0.png'; 
        }
    } catch (error) {
        console.error(`Erreur lors de la récupération de l'avatar Discord pour l'ID ${userID}:`, error.message);
        return 'https://cdn.discordapp.com/embed/avatars/0.png';
    }
}

// Charger une image à partir d'une URL en utilisant sharp pour traiter les images
async function loadImageFromURL(url) {
    try {
        // Télécharger et traiter l'image avec sharp
        const response = await axios({
            url,
            responseType: 'arraybuffer',
        });
        const imageBuffer = Buffer.from(response.data);
        // Convertir en PNG pour compatibilité avec Canvas
        const processedImageBuffer = await sharp(imageBuffer).toBuffer();
        return await loadImage(processedImageBuffer);
    } catch (error) {
        console.error(`Erreur lors du chargement de l'image à partir de l'URL ${url}:`, error.message);
        return null;
    }
}

router.get('/', async (req, res) => {
    // Utilisation des noms de variables simplifiés
    const { title, text, avatar, background } = req.query;

    const width = 800;
    const height = 300; 
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');
    const cornerRadius = 30; 

    // Dessiner le fond avec arrondis
    ctx.fillStyle = '#000000';
    ctx.beginPath();
    ctx.moveTo(cornerRadius, 0);
    ctx.arcTo(width, 0, width, height, cornerRadius);
    ctx.arcTo(width, height, 0, height, cornerRadius);
    ctx.arcTo(0, height, 0, 0, cornerRadius);
    ctx.arcTo(0, 0, width, 0, cornerRadius);
    ctx.closePath();
    ctx.fill();

    // Si une image de fond est fournie, la charger
    if (background) {
        const backgroundImage = await loadImageFromURL(background);
        if (backgroundImage) {
            ctx.save();
            ctx.beginPath();
            ctx.moveTo(cornerRadius, 0);
            ctx.arcTo(width, 0, width, height, cornerRadius);
            ctx.arcTo(width, height, 0, height, cornerRadius);
            ctx.arcTo(0, height, 0, 0, cornerRadius);
            ctx.arcTo(0, 0, width, 0, cornerRadius);
            ctx.clip();
            ctx.drawImage(backgroundImage, 0, 0, width, height);
            ctx.restore();
        }
    }

    // Charger l'image de profil
    if (avatar) {
        const isDiscordID = /^\d+$/.test(avatar);
        const profileURL = isDiscordID ? await fetchDiscordAvatar(avatar) : avatar;
        const profile = profileURL ? await loadImageFromURL(profileURL) : null;
        if (profile) {
            const profileSize = 150; 
            ctx.save();
            ctx.beginPath();
            ctx.arc(120, height / 2, profileSize / 2, 0, Math.PI * 2, true);
            ctx.closePath();
            ctx.clip();
            ctx.drawImage(profile, 120 - profileSize / 2, (height / 2) - profileSize / 2, profileSize, profileSize);
            ctx.restore();
        }
    }

    // Ajouter le titre avec la police "Courier New"
    ctx.font = 'bold 48px "Courier New", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
    ctx.shadowBlur = 4;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(title || 'Pseudo', 180, 80);

    // Ajouter le sous-titre avec la police "Courier New"
    ctx.font = 'italic 36px "Courier New", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(text || 'Bienvenue sur le serveur !', 180, 150);

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
