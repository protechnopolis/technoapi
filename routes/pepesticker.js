const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const axios = require('axios');

const router = express.Router();

// Fonction pour charger une image à partir d'une URL
async function loadImageFromURL(url) {
    const response = await axios({
        url,
        responseType: 'arraybuffer',
    });
    return await loadImage(Buffer.from(response.data));
}

router.get('/', async (req, res) => {
    const { image } = req.query;

    if (!image) {
        return res.status(400).json({ error: 'Le paramètre "image" est requis.' });
    }

    try {
        // Dimensions du canvas
        const canvasWidth = 2939;
        const canvasHeight = 2559;
        const canvas = createCanvas(canvasWidth, canvasHeight);
        const ctx = canvas.getContext('2d');

        // Charger l'image utilisateur
        const userImage = await loadImageFromURL(image);

        // Dimensions de l'image ronde
        const circleDiameter = canvasWidth / 1.8; // Taille légèrement augmentée
        const circleX = circleDiameter / 6; // Déplacement vers la droite
        const circleY = canvasHeight - circleDiameter * 0.9; // Débordement en bas

        // Dessiner l'image ronde
        const circleRadius = circleDiameter / 2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(
            circleX + circleRadius,
            circleY + circleRadius,
            circleRadius,
            0,
            Math.PI * 2
        );
        ctx.closePath();
        ctx.clip();
        const circleSize = Math.min(userImage.width, userImage.height); // Utiliser la plus petite dimension
        ctx.drawImage(
            userImage,
            (userImage.width - circleSize) / 2, // Centrer
            (userImage.height - circleSize) / 2, // Centrer
            circleSize,
            circleSize,
            circleX,
            circleY,
            circleDiameter,
            circleDiameter
        );
        ctx.restore();

        // Charger et dessiner Pepe
        const pepeImage = await loadImage('./data/pepe.png');
        const pepeHeight = pepeImage.height * (canvasWidth / pepeImage.width); // Conserver proportions
        ctx.drawImage(pepeImage, 0, canvasHeight - pepeHeight, canvasWidth, pepeHeight);

        // Charger et dessiner les mains
        const handsImage = await loadImage('./data/pepemains.png');
        const handsHeight = handsImage.height * (canvasWidth / handsImage.width); // Conserver proportions
        ctx.drawImage(handsImage, 0, canvasHeight - handsHeight, canvasWidth, handsHeight);

        // Envoyer l'image directement dans la réponse
        res.setHeader('Content-Type', 'image/png');
        canvas.createPNGStream().pipe(res);
    } catch (error) {
        console.error('Erreur lors de la génération de l\'image :', error.message);
        res.status(500).json({
            error: 'Une erreur s\'est produite lors du traitement de l\'image.',
            details: error.message,
        });
    }
});

module.exports = router;
