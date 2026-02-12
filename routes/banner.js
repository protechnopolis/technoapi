const express = require('express');
const sharp = require('sharp');
const axios = require('axios');
const path = require('path');
const router = express.Router();

// Chemin vers l'image de fond par défaut
const DEFAULT_BACKGROUND_PATH = path.join(__dirname, '../data/bg.png');

// Fonction pour charger une image à partir d'une URL ou d'un chemin local
async function loadImageFromURL(url) {
    try {
        if (url && url.startsWith('http')) {
            const response = await axios({ url, responseType: 'arraybuffer' });
            return sharp(Buffer.from(response.data));
        } else if (url) {
            return sharp(url);
        }
        return null;
    } catch (error) {
        console.error(`Erreur lors du chargement de l'image à partir de l'URL ${url}:`, error.message);
        return null;
    }
}

// Fonction pour ajuster la taille du texte
function measureText(ctx, text, maxWidth) {
    let fontSize = 48; // Taille initiale
    let textWidth;
    do {
        ctx.font = `${fontSize}px "Poppins"`;
        textWidth = ctx.measureText(text).width;
        fontSize -= 1;
    } while (textWidth > maxWidth && fontSize > 10);
    return fontSize;
}

router.get('/', async (req, res) => {
    const { text = 'Texte par défaut', background, width = 800, height = 300 } = req.query;

    const canvasWidth = parseInt(width);
    const canvasHeight = parseInt(height);
    const cornerRadius = 30; // Rayon des coins arrondis
    const margin = 20; // Marge autour du texte

    const canvas = sharp({
        create: {
            width: canvasWidth,
            height: canvasHeight,
            channels: 4,
            background: { r: 0, g: 0, b: 0, alpha: 1 } // Fond noir par défaut
        }
    });

    // Charger l'image de fond (image par défaut si aucune URL fournie)
    let backgroundImage = await loadImageFromURL(background) || await loadImageFromURL(DEFAULT_BACKGROUND_PATH);

    if (backgroundImage) {
        // Redimensionner et centrer l'image de fond
        const metadata = await backgroundImage.metadata();
        const scale = Math.max(canvasWidth / metadata.width, canvasHeight / metadata.height);

        backgroundImage = await backgroundImage
            .resize(Math.round(metadata.width * scale), Math.round(metadata.height * scale))
            .extract({
                left: Math.max(0, Math.floor((metadata.width * scale - canvasWidth) / 2)),
                top: Math.max(0, Math.floor((metadata.height * scale - canvasHeight) / 2)),
                width: canvasWidth,
                height: canvasHeight
            })
            .toBuffer();
    } else {
        backgroundImage = await canvas.png().toBuffer();
    }

    // Créer un nouveau canvas avec l'image de fond
    const finalCanvas = sharp(backgroundImage)
        .composite([{ input: backgroundImage }]);

    // Dessiner le texte centré
    const { createCanvas, loadImage } = require('canvas');
    const textCanvas = createCanvas(canvasWidth, canvasHeight);
    const ctx = textCanvas.getContext('2d');

    ctx.font = '48px "Poppins"'; // Définir une taille initiale
    const adjustedFontSize = measureText(ctx, text, canvasWidth - margin * 2);
    ctx.font = `${adjustedFontSize}px "Poppins"`;
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvasWidth / 2, canvasHeight / 2);

    const textBuffer = textCanvas.toBuffer();

    // Combiner le texte avec l'image de fond
    const finalImage = await finalCanvas
        .composite([{ input: textBuffer, top: 0, left: 0 }])
        .png()
        .toBuffer();

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    res.send(finalImage);
});

module.exports = router;
