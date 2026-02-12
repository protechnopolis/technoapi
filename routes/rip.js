const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const axios = require('axios');
const path = require('path');
const fs = require('fs');

const router = express.Router();

// Fonction pour charger une image à partir d'une URL
async function loadImageFromURL(url) {
    const response = await axios({
        url,
        responseType: 'arraybuffer',
    });
    return await loadImage(Buffer.from(response.data));
}

// Fonction pour charger une image locale de manière sécurisée
async function loadLocalImage(filePath) {
    const fullPath = path.resolve(filePath);
    if (!fs.existsSync(fullPath)) {
        throw new Error(`Le fichier à l'emplacement ${fullPath} n'existe pas.`);
    }
    return await loadImage(fullPath);
}

router.get('/', async (req, res) => {
    const { image } = req.query;

    if (!image) {
        return res.status(400).json({ error: 'Le paramètre "image" est requis.' });
    }

    try {
        // Charger l'image de fond (tombstone)
        const tombstonePath = path.join(__dirname, '../data/tombstone.png');
        const tombstoneImage = await loadLocalImage(tombstonePath);

        const canvasWidth = tombstoneImage.width;
        const canvasHeight = tombstoneImage.height;
        const canvas = createCanvas(canvasWidth, canvasHeight);
        const ctx = canvas.getContext('2d');

        // Dessiner l'image de fond sur le canvas
        ctx.drawImage(tombstoneImage, 0, 0, canvasWidth, canvasHeight);

        // Charger l'image utilisateur
        const userImage = await loadImageFromURL(image);

        // Définir la taille de l'image utilisateur pour la rendre encore plus petite
        const maxSize = Math.min(canvasWidth, canvasHeight) / 4; // Un peu plus petit (1/4 du canvas)
        const ratio = Math.min(maxSize / userImage.width, maxSize / userImage.height); // Garder le ratio intact
        const userImageWidth = userImage.width * ratio;
        const userImageHeight = userImage.height * ratio;

        // Calculer la position de l'image utilisateur (centrée horizontalement et encore plus bas)
        const x = (canvasWidth - userImageWidth) / 2;
        const y = (canvasHeight - userImageHeight) / 2 + 100; // Déplacer encore plus vers le bas

        // Créer un masque circulaire pour l'image (sans la couper)
        const circleRadius = Math.min(userImageWidth, userImageHeight) / 2;
        ctx.save();
        ctx.beginPath();
        ctx.arc(x + circleRadius, y + circleRadius, circleRadius, 0, Math.PI * 2);
        ctx.closePath();
        ctx.clip();

        // Dessiner l'image utilisateur à l'intérieur du cercle, sans la couper
        ctx.drawImage(userImage, x, y, userImageWidth, userImageHeight);
        ctx.restore(); // Annuler le clip pour ne pas affecter les autres dessins

        // Envoyer l'image générée dans la réponse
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
