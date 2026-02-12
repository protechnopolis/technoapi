const express = require('express');
const axios = require('axios');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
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

// Fonction pour gérer les retours à la ligne corrects du texte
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

// Ajout d'une méthode pour dessiner des rectangles avec des coins arrondis
function roundRect(ctx, x, y, width, height, radius) {
    if (width < 2 * radius) radius = width / 2;
    if (height < 2 * radius) radius = height / 2;
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
    return ctx;
}

// Middleware de gestion des requêtes
router.get('/', async (req, res) => {
    const { senderId, responderId, senderMessage, responderMessage } = req.query;

    if (!senderId || !responderId) {
        return res.status(400).send('Discord user IDs are required.');
    }

    const senderInfo = await getUserInfo(senderId);
    const responderInfo = await getUserInfo(responderId);

    if (!senderInfo || !responderInfo) {
        return res.status(500).send('Error fetching user information.');
    }

    const { username: senderUsername, avatar: senderAvatar } = senderInfo;
    const { username: responderUsername, avatar: responderAvatar } = responderInfo;

    const senderAvatarUrl = `https://cdn.discordapp.com/avatars/${senderId}/${senderAvatar}.png`;
    const responderAvatarUrl = `https://cdn.discordapp.com/avatars/${responderId}/${responderAvatar}.png`;

    const width = 800;
    const height = 650; // Hauteur ajustée pour le contenu supplémentaire
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Couleur de fond
    ctx.fillStyle = '#36393F';
    ctx.fillRect(0, 0, width, height);

    // Charger et afficher l'avatar de l'expéditeur
    try {
        const senderAvatarImage = await loadImage(senderAvatarUrl);
        const senderAvatarX = 20;
        const senderAvatarY = 20;
        const avatarSize = 40;

        // Masque de découpage circulaire pour l'avatar
        ctx.save();
        ctx.beginPath();
        ctx.arc(senderAvatarX + avatarSize / 2, senderAvatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();

        ctx.drawImage(senderAvatarImage, senderAvatarX, senderAvatarY, avatarSize, avatarSize);
        ctx.restore();
    } catch (error) {
        console.error('Erreur lors du chargement de l\'avatar de l\'expéditeur:', error.message);
    }

    // Afficher le nom d'utilisateur de l'expéditeur
    ctx.font = '16px Arial Bold'; 
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(senderUsername, 80, 40);

    // Afficher l'heure du message
    const pseudoWidth = ctx.measureText(senderUsername).width;
    const timeX = 80 + pseudoWidth + 10;
    ctx.font = '14px Arial'; 
    ctx.fillStyle = '#72767D';
    ctx.fillText('Today at 6:51 PM', timeX, 40);

    // Afficher le message de l'expéditeur
    ctx.font = '16px Arial'; 
    ctx.fillStyle = '#FFFFFF';
    const maxWidth = width - 100;
    const lineHeight = 20;
    const startY = 60;
    const lines = wrapText(ctx, senderMessage, 80, startY, maxWidth, lineHeight);

    lines.forEach(line => {
        ctx.fillText(line.text, 80, line.y);
    });

    // Recouvrir complètement le lien Nitro avec une bande noire arrondie et plus sombre
    const linkText = 'https://discord.gift/XXXX-XXXX-XXXX'; 
    const linkY = lines[lines.length - 1].y + lineHeight + 10; // Espacement réduit pour le lien
    const linkWidth = ctx.measureText(linkText).width;

    ctx.fillStyle = '#1E2124';  // Couleur de bande encore plus sombre
    roundRect(ctx, 80, linkY - 14, linkWidth + 10, 24, 5).fill();

    // Charger et afficher l'image du cadeau Nitro en conservant les proportions
    let nitroY;
    let nitroHeight;
    try {
        const nitroImagePath = path.join(__dirname, '../data/nitro.png');
        const nitroImage = await loadImage(nitroImagePath); 
        const nitroX = 80;
        nitroY = linkY + 20; // Positionnement plus proche de la bande
        const nitroOriginalWidth = nitroImage.width;
        const nitroOriginalHeight = nitroImage.height;
        const nitroWidth = 450; // Largeur ajustée pour ne pas déformer
        nitroHeight = (nitroOriginalHeight / nitroOriginalWidth) * nitroWidth; // Calcul de la hauteur pour garder les proportions
        ctx.drawImage(nitroImage, nitroX, nitroY, nitroWidth, nitroHeight);
    } catch (error) {
        console.error('Erreur lors du chargement de l\'image Nitro:', error.message);
    }

    // Charger et afficher l'avatar du répondant
    try {
        const responderAvatarImage = await loadImage(responderAvatarUrl);
        const responderAvatarX = 20;
        const responderAvatarY = nitroY + nitroHeight + 20; // Positionnement plus proche de l'image Nitro
        const avatarSize = 40;

        // Masque de découpage circulaire pour l'avatar
        ctx.save();
        ctx.beginPath();
        ctx.arc(responderAvatarX + avatarSize / 2, responderAvatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip();

        ctx.drawImage(responderAvatarImage, responderAvatarX, responderAvatarY, avatarSize, avatarSize);
        ctx.restore();

        // Afficher le nom d'utilisateur du répondant avec l'heure
        const responderNameY = responderAvatarY + 10;
        ctx.font = '16px Arial Bold'; 
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(responderUsername, 80, responderNameY);

        const responderTimeX = 80 + ctx.measureText(responderUsername).width + 10;
        ctx.font = '14px Arial'; 
        ctx.fillStyle = '#72767D';
        ctx.fillText('Today at 6:54 PM', responderTimeX, responderNameY);

        // Afficher le message du répondant
        ctx.font = '16px Arial'; 
        ctx.fillStyle = '#FFFFFF';
        const responderLines = wrapText(ctx, responderMessage, 80, responderNameY + 20, maxWidth, lineHeight);
        responderLines.forEach(line => {
            ctx.fillText(line.text, 80, line.y);
        });

    } catch (error) {
        console.error('Erreur lors du chargement de l\'avatar du répondant:', error.message);
    }

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
