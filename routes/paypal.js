const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
const router = express.Router();

router.get('/', async (req, res) => {
    const { user = 'OxalisHeberg', amount = '0.01' } = req.query;
    const formattedAmount = `${amount} EUR`;
    const message = `You've sent ${formattedAmount} to ${user}`;

    // Charger la bannière PayPal et les boutons à partir des images
    const bannerPath = path.join(__dirname, '../data/paypal.png');
    const buttonsPath = path.join(__dirname, '../data/ppbuttons.png');
    const banner = await loadImage(bannerPath);
    const buttons = await loadImage(buttonsPath);

    // Définir les dimensions de la bannière, des boutons et du canvas
    const bannerWidth = banner.width;
    const bannerHeight = banner.height;
    const buttonsWidth = buttons.width;
    const buttonsHeight = buttons.height;
    const canvasHeight = 450;  // Hauteur totale augmentée
    const canvas = createCanvas(bannerWidth, canvasHeight);
    const ctx = canvas.getContext('2d');

    // Arrière-plan blanc
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, bannerWidth, canvasHeight);

    // Dessiner la bannière en haut du canvas avec sa taille normale
    ctx.drawImage(banner, 0, 0, bannerWidth, bannerHeight);

    // Appliquer un léger flou au texte pour qu'il soit légèrement flou mais lisible
    ctx.font = '24px Arial';
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'center';

    // Appliquer une légère passe de flou avec une très faible déviation
    ctx.globalAlpha = 0.8;  // Légère réduction de l'opacité pour adoucir l'effet
    ctx.fillText(message, bannerWidth / 2 + 0.5, bannerHeight + 100 + 0.5);  // Légère déviation pour flou doux
    ctx.fillText(message, bannerWidth / 2 - 0.5, bannerHeight + 100 - 0.5);  // Légère déviation dans l'autre sens

    // Remettre l'opacité à 1 pour le reste des éléments
    ctx.globalAlpha = 1;

    // Centrer et dessiner les boutons sous le texte principal
    const buttonsX = (bannerWidth - buttonsWidth) / 2;  // Calculer la position X pour centrer les boutons
    const buttonsY = bannerHeight + 160;  // Position Y sous le texte (ajusté pour la nouvelle hauteur)
    ctx.drawImage(buttons, buttonsX, buttonsY, buttonsWidth, buttonsHeight);

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
