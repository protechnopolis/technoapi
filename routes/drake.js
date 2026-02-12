const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
const router = express.Router();

const DRAKE_NO_PATH = path.join(__dirname, '../data/drakeno.png');
const DRAKE_YES_PATH = path.join(__dirname, '../data/drakeyes.png');

async function loadImageFromPath(imagePath) {
    try {
        return await loadImage(imagePath);
    } catch (error) {
        console.error(`Erreur lors du chargement de l'image à partir du chemin ${imagePath}:`, error.message);
        return null;
    }
}

function wrapText(ctx, text, x, y, maxWidth, maxHeight, lineHeight) {
    const words = text.split(' ');
    let line = '';
    const lines = [];
    let totalHeight = 0;

    for (let n = 0; n < words.length; n++) {
        let testLine = line + words[n] + ' ';
        let metrics = ctx.measureText(testLine);
        let testWidth = metrics.width;

        if (testWidth > maxWidth && n > 0) {
            lines.push(line);
            line = words[n] + ' ';
            totalHeight += lineHeight;
        } else {
            line = testLine;
        }
    }
    lines.push(line);
    totalHeight += lineHeight;

    let yOffset = y + (maxHeight - totalHeight) / 2;

    for (const line of lines) {
        ctx.fillText(line, x, yOffset);
        yOffset += lineHeight;
    }
}

router.get('/', async (req, res) => {
    const {
        title = '', 
        textNo = 'Texte pour Drake No',
        textYes = 'Texte pour Drake Yes'
    } = req.query;

    const size = 800;
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    const drakeNoImage = await loadImageFromPath(DRAKE_NO_PATH);
    const drakeYesImage = await loadImageFromPath(DRAKE_YES_PATH);

    if (!drakeNoImage || !drakeYesImage) {
        return res.status(500).send('Erreur lors du chargement des images.');
    }

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, size, size);

    const titleHeight = title ? 50 : 0;
    const imageHeight = (size - titleHeight) / 2;

    ctx.drawImage(drakeNoImage, 0, titleHeight, size / 2, imageHeight);
    ctx.drawImage(drakeYesImage, 0, titleHeight + imageHeight, size / 2, imageHeight);

    if (title) {
        ctx.font = 'bold 36px "Courier New"';
        ctx.fillStyle = '#000000';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(title, size / 2, titleHeight / 2);
    }

    ctx.font = 'bold 30px "Courier New"';
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(size / 2, titleHeight, size / 2, imageHeight);
    ctx.fillRect(size / 2, titleHeight + imageHeight, size / 2, imageHeight);

    ctx.fillStyle = '#000000';
    wrapText(ctx, textNo, size / 2 + 20, titleHeight, size / 2 - 40, imageHeight, 40);
    wrapText(ctx, textYes, size / 2 + 20, titleHeight + imageHeight, size / 2 - 40, imageHeight, 40);

    // Ajouter les lignes délimitantes
    ctx.strokeStyle = '#000000';
    ctx.lineWidth = 4;

    // Ligne verticale centrale
    ctx.beginPath();
    ctx.moveTo(size / 2, title ? titleHeight : 0);
    ctx.lineTo(size / 2, size);
    ctx.stroke();

    // Ligne horizontale au milieu, délimitant les deux cases
    ctx.beginPath();
    ctx.moveTo(0, titleHeight + imageHeight);
    ctx.lineTo(size, titleHeight + imageHeight);
    ctx.stroke();

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
