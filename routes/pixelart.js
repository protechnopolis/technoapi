const express = require('express');
const axios = require('axios');
const sharp = require('sharp');  // Nous utilisons ici sharp pour manipuler les images, mais pas pour la pixelisation en elle-même
const { createCanvas, loadImage } = require('canvas');  // Utilisation de la bibliothèque canvas pour créer l'image pixelisée
const router = express.Router();

router.get('/', async (req, res) => {
    const { url, pixelSize = 10 } = req.query;

    if (!url) {
        return res.status(400).json({
            error: 'Veuillez fournir une URL d\'image valide (exemple: ?url=https://example.com/image.jpg&pixelSize=10).',
        });
    }

    try {
        // Téléchargement de l'image depuis l'URL
        const response = await axios({
            url,
            method: 'GET',
            responseType: 'arraybuffer',
        });

        const imageBuffer = Buffer.from(response.data);

        // Charger l'image avec sharp pour obtenir les métadonnées
        const image = await sharp(imageBuffer).metadata();

        if (!image || !image.format) {
            throw new Error('Image non valide ou format inconnu.');
        }

        // Conversion en JPG si nécessaire (si format n'est pas déjà JPG)
        let jpgImageBuffer = imageBuffer;
        if (image.format !== 'jpeg' && image.format !== 'jpg') {
            jpgImageBuffer = await sharp(imageBuffer)
                .toFormat('jpeg') // Conversion en JPG
                .toBuffer();
        }

        // Charger l'image à l'aide de canvas
        loadImage(jpgImageBuffer).then((img) => {
            const canvas = createCanvas(img.width, img.height);
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);

            // Pixelisation: Réduire l'image à une petite taille
            const pixelWidth = Math.floor(img.width / pixelSize);
            const pixelHeight = Math.floor(img.height / pixelSize);
            const smallCanvas = createCanvas(pixelWidth, pixelHeight);
            const smallCtx = smallCanvas.getContext('2d');
            smallCtx.drawImage(canvas, 0, 0, pixelWidth, pixelHeight);

            // Redimensionner à la taille d'origine pour obtenir un effet de pixelisation
            const pixelatedCanvas = createCanvas(img.width, img.height);
            const pixelatedCtx = pixelatedCanvas.getContext('2d');
            pixelatedCtx.imageSmoothingEnabled = false;  // Désactiver lissage des images pour garder l'effet de pixelisation
            pixelatedCtx.drawImage(smallCanvas, 0, 0, img.width, img.height);

            // Renvoyer l'image pixelisée au format PNG
            const pixelatedImageBuffer = pixelatedCanvas.toBuffer('image/png');
            res.setHeader('Content-Type', 'image/png');
            res.send(pixelatedImageBuffer);
        }).catch((error) => {
            res.status(500).json({
                error: 'Erreur lors du traitement de l\'image.',
                details: error.message,
            });
        });

    } catch (error) {
        res.status(500).json({
            error: 'Erreur lors du téléchargement ou de la transformation de l\'image en pixel art.',
            details: error.message,
        });
    }
});

module.exports = router;
