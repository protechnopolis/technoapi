const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
const router = express.Router();

router.get('/', async (req, res) => {
    const { text } = req.query;

    // Charger l'image de fond
    const backgroundPath = path.resolve(__dirname, '../data/nothing.jpg');
    const backgroundImage = await loadImage(backgroundPath);

    // Dimensions de l'image
    const canvasWidth = 1080;
    const canvasHeight = 1367;
    const canvas = createCanvas(canvasWidth, canvasHeight);
    const ctx = canvas.getContext('2d');

    // Dessiner l'image de fond
    ctx.drawImage(backgroundImage, 0, 0, canvasWidth, canvasHeight);

    // Définir le rectangle en haut à droite pour le texte
    const textBoxWidth = 497;
    const textBoxHeight = 296;
    const textBoxX = canvasWidth - textBoxWidth; // Coin en haut à droite
    const textBoxY = 0;

    // Ajouter un espace de 10 pixels autour, avec un espace supplémentaire à droite
    const padding = 10;
    const rightPadding = 20; // Plus d'espace à droite
    const paddedTextBoxWidth = textBoxWidth - padding - rightPadding; // Ajuster l'espace disponible en largeur
    const paddedTextBoxHeight = textBoxHeight - 2 * padding; // L'espace en hauteur reste le même

    // Fonction pour ajuster la taille du texte
    function adjustTextToFit(text, maxWidth, maxHeight) {
        let fontSize = 40;
        ctx.font = `${fontSize}px Arial`;
        let lineHeight = fontSize * 1.2;

        while (fontSize > 10) { // Taille de police minimale
            const words = text.split(' ');
            let lines = [];
            let currentLine = '';

            // Construire les lignes
            for (let i = 0; i < words.length; i++) {
                const testLine = currentLine + words[i] + ' ';
                const metrics = ctx.measureText(testLine);
                const testWidth = metrics.width;

                if (testWidth > maxWidth && i > 0) {
                    lines.push(currentLine.trim());
                    currentLine = words[i] + ' ';
                } else {
                    currentLine = testLine;
                }
            }
            lines.push(currentLine.trim());

            // Vérifier si le texte tient dans le rectangle
            const totalHeight = lines.length * lineHeight;
            if (totalHeight <= maxHeight) {
                return { lines, fontSize, lineHeight }; // Le texte rentre, retourner les lignes et la taille de police
            }

            // Réduire la taille de la police pour essayer de faire rentrer le texte
            fontSize -= 2;
            lineHeight = fontSize * 1.2;
            ctx.font = `${fontSize}px Arial`;
        }

        return { lines, fontSize, lineHeight }; // Retourner les lignes, même si elles dépassent
    }

    // Ajuster le texte pour qu'il tienne dans le rectangle
    const { lines, fontSize, lineHeight } = adjustTextToFit(text, paddedTextBoxWidth, paddedTextBoxHeight);

    // Calculer la hauteur totale du texte
    const totalTextHeight = lines.length * lineHeight;

    // Dessiner le texte ligne par ligne, centré dans le carré imaginaire
    for (let i = 0; i < lines.length; i++) {
        const lineWidth = ctx.measureText(lines[i]).width;
        const x = textBoxX + padding + (paddedTextBoxWidth - lineWidth) / 2; // Centré horizontalement
        const y = textBoxY + padding + (paddedTextBoxHeight - totalTextHeight) / 2 + i * lineHeight; // Centré verticalement
        ctx.fillText(lines[i], x, y);
    }

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
