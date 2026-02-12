const express = require('express');
const { createCanvas } = require('canvas');
const router = express.Router();

router.get('/', (req, res) => {
    const { ping } = req.query;

    if (!ping || isNaN(ping)) {
        return res.status(400).send('Veuillez fournir un ping valide en paramètre.');
    }

    const pingValue = parseFloat(ping);
    const pingText = new Intl.NumberFormat('en-US').format(pingValue); // Formatage sans notation scientifique
    const width = 600;
    const height = 200;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Couleurs et style de fond
    ctx.fillStyle = '#1A1A1A';
    ctx.fillRect(0, 0, width, height);

    // Texte du ping
    ctx.font = 'bold 50px "Courier New", monospace';
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${pingText} ms`, 50, height / 2);

    // Dessin des barres de réseau
    const barWidth = 40;
    const barGap = 15;
    const maxBars = 3;
    const baseX = 350;
    const baseY = height - 50;
    const maxHeight = 100;

    const activeBars =
        pingValue <= 50 ? 3 : pingValue <= 100 ? 2 : 1; // Déterminer le nombre de barres actives
    const barColor =
        pingValue <= 50
            ? '#00FF00' // Vert
            : pingValue <= 100
            ? '#FFA500' // Orange
            : '#FF0000'; // Rouge

    for (let i = 0; i < maxBars; i++) {
        const barHeight = ((i + 1) / maxBars) * maxHeight;
        const x = baseX + i * (barWidth + barGap);
        const y = baseY - barHeight;

        drawRoundedRect(ctx, x, y, barWidth, barHeight, 10, i < activeBars ? barColor : '#555555');
    }

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

// Fonction utilitaire pour dessiner un rectangle arrondi
function drawRoundedRect(ctx, x, y, width, height, radius, color) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.arcTo(x + width, y, x + width, y + radius, radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.arcTo(x + width, y + height, x + width - radius, y + height, radius);
    ctx.lineTo(x + radius, y + height);
    ctx.arcTo(x, y + height, x, y + height - radius, radius);
    ctx.lineTo(x, y + radius);
    ctx.arcTo(x, y, x + radius, y, radius);
    ctx.closePath();

    ctx.fillStyle = color; // Couleur dynamique
    ctx.fill();
}

module.exports = router;
