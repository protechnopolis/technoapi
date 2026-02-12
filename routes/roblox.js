const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// Fonction pour charger une image à partir d'une URL
const loadImageFromURL = async (url) => {
    const response = await axios.get(url, { responseType: 'arraybuffer' });
    return await loadImage(Buffer.from(response.data, 'binary'));
};

// Fonction pour dessiner du texte sur plusieurs lignes avec alignement correct
const drawWrappedText = (ctx, text, x, y, maxWidth, lineHeight) => {
    const words = text.split(' ');
    let line = '';
    let startX = x;

    for (let i = 0; i < words.length; i++) {
        const testLine = line + words[i] + ' ';
        const testWidth = ctx.measureText(testLine).width;

        // Si la ligne est trop longue, on la dessine et on passe à la suivante
        if (testWidth > maxWidth && i > 0) {
            ctx.fillText(line, startX, y);
            line = words[i] + ' ';
            y += lineHeight; // Passer à la ligne suivante
        } else {
            line = testLine;
        }
    }

    // Dessiner la dernière ligne
    ctx.fillText(line, startX, y);
};

router.get('/', async (req, res) => {
    const {
        username = 'Robloxian',
        avatar = 'https://devforum-uploads.s3.dualstack.us-east-2.amazonaws.com/uploads/original/5X/c/7/5/3/c753d203a24f35fad9c82c549e8a5ed97ec18a88.png',  // Avatar par défaut
        date = 'Mar 7, 2023',  // Date par défaut
        time = '8:34 AM',  // Heure par défaut
        amount = 800  // Quantité par défaut de Robux
    } = req.query;

    try {
        // Charger l'avatar à partir de l'URL
        const avatarImage = await loadImageFromURL(avatar);

        // Charger l'image du symbole Robux
        const robuxIcon = await loadImage(path.join(__dirname, '../data/robux.png'));

        // Définir les dimensions du canvas
        const canvasWidth = 1000;
        const canvasHeight = 150;

        // Créer le canvas
        const canvas = createCanvas(canvasWidth, canvasHeight);
        const ctx = canvas.getContext('2d');

        // Fond blanc
        ctx.fillStyle = '#f4f5f6';
        ctx.fillRect(0, 0, canvasWidth, canvasHeight);

        // Dessiner les colonnes (Date, User, Description) en haut avec une couleur plus sombre
        ctx.fillStyle = '#d1d4d9';  // Couleur de la ligne sombre
        ctx.fillRect(0, 0, canvasWidth, 30);

        // Définir les polices et couleurs de base
        ctx.font = 'bold 12px Arial';  // Taille de la police plus petite
        ctx.fillStyle = '#697582';

        // Titres des colonnes
        ctx.fillText('Date', 20, 20);
        ctx.fillText('User', 250, 20);
        ctx.fillText('Description', 450, 20);

        // Afficher la date et l'heure
        ctx.font = '12px Arial';
        ctx.fillStyle = '#000';
        ctx.fillText(date, 20, 50);
        ctx.fillText(time, 20, 70);

        // Dessiner l'avatar en cercle et le centrer verticalement par rapport au texte
        const avatarSize = 30;  // Taille réduite de l'avatar
        const avatarX = 250;
        const avatarY = 45;  // Position plus haute

        ctx.save();
        ctx.beginPath();
        ctx.arc(avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();
        ctx.drawImage(avatarImage, avatarX, avatarY, avatarSize, avatarSize);
        ctx.restore();

        // Afficher le nom d'utilisateur avec une taille plus petite et plus haut
        ctx.font = 'bold 12px Arial';  // Plus petite taille de police
        ctx.fillText(username, 290, 60);  // Position plus haute

        // Afficher le rôle de l'utilisateur "Owner"
        ctx.font = '10px Arial';
        ctx.fillText('Owner', 290, 75);  // Position plus haute

        // Afficher la description avec le symbole Robux et permettre le retour à la ligne aligné
        ctx.font = '12px Arial';
        ctx.fillStyle = '#000';

        // Décrire la dépense avec le symbole Robux
        const descriptionText = `${username} spent `;
        const amountText = `${amount} of group funds for: one-time payout of Robux from group funds to 4RBX (${amount})`;

        // Position du texte de description
        const descX = 450;
        const descY = 60;
        const maxDescWidth = 500;  // Largeur maximale pour la section Description
        const lineHeight = 20;

        // Dessiner le texte avant l'icône Robux
        drawWrappedText(ctx, descriptionText, descX, descY, maxDescWidth, lineHeight);

        // Dessiner l'icône Robux juste après
        ctx.drawImage(robuxIcon, descX + ctx.measureText(descriptionText).width, descY - 10, 15, 15);

        // Dessiner le texte après l'icône Robux avec alignement au même endroit
        drawWrappedText(ctx, amountText, descX + ctx.measureText(descriptionText).width + 20, descY, maxDescWidth - ctx.measureText(descriptionText).width - 20, lineHeight);

        // Envoyer l'image générée
        res.setHeader('Content-Type', 'image/png');
        canvas.pngStream().pipe(res);
    } catch (error) {
        console.error('Erreur lors de la génération de l\'image:', error);
        res.status(500).send('Erreur lors de la génération de l\'image.');
    }
});

module.exports = router;
