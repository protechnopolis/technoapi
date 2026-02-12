const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
const router = express.Router();

router.get('/', async (req, res) => {
    // Récupérer les paramètres de requête
    const { customText = 'Exemple' } = req.query; // Texte personnalisé, défaut à 'Exemple'

    // Chemin de l'image de fond
    const imagePath = path.join(__dirname, '../data/hasmeme.png');
    const image = await loadImage(imagePath);

    // Définir les dimensions du canvas
    const imageWidth = image.width;
    const imageHeight = image.height;

    const canvas = createCanvas(imageWidth, imageHeight);
    const ctx = canvas.getContext('2d');

    // Dessiner l'image de fond sur le canvas
    ctx.drawImage(image, 0, 0, imageWidth, imageHeight);

    // Définir les propriétés du texte
    const marginFromRight = 30; // Distance fixe depuis le bord droit
    const fontSize = 24; // Taille de la police
    const text = `Has ${customText}`;

    // Définir la police en gras
    ctx.font = `bold ${fontSize}px Arial`;
    ctx.fillStyle = '#ffffff'; // Couleur du texte (blanc)
    ctx.textAlign = 'right'; // Alignement du texte à droite

    // Calculer la position du texte avec un point fixe depuis le bord droit
    const x = imageWidth - marginFromRight; // Position X fixe
    const y = fontSize + 10; // Position Y, ajustée en fonction de la taille de la police et d'une petite marge

    // Dessiner le texte sur l'image
    ctx.fillText(text, x, y);

    // Définir l'en-tête de la réponse sur image/png
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
