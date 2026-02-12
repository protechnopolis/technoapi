const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
const fs = require('fs');
const router = express.Router();

// Fonction pour chercher une image sans tenir compte de l'extension
const findImageFile = (basePath, imageType) => {
    const extensions = ['.png', '.jpg', '.jpeg', '.gif'];  // Extensions supportées
    for (let ext of extensions) {
        const filePath = path.join(basePath, `${imageType}${ext}`);
        if (fs.existsSync(filePath)) {
            return filePath;
        }
    }
    return null;  // Retourne null si aucune image n'a été trouvée
};

// Fonction pour diviser le texte en lignes sans couper les mots
const wrapText = (ctx, text, maxWidth) => {
    const words = text.split(' ');
    let lines = [];
    let currentLine = words[0];

    for (let i = 1; i < words.length; i++) {
        const word = words[i];
        const width = ctx.measureText(currentLine + ' ' + word).width;
        if (width < maxWidth) {
            currentLine += ' ' + word;
        } else {
            lines.push(currentLine);
            currentLine = word;
        }
    }
    lines.push(currentLine);
    return lines;
};

// Fonction pour obtenir la liste des fichiers d'image sans extension
const getImageFiles = (basePath) => {
    const files = fs.readdirSync(basePath);
    const supportedExtensions = ['.png', '.jpg', '.jpeg', '.gif'];
    const imageFiles = files
        .filter(file => supportedExtensions.includes(path.extname(file)))
        .map(file => path.basename(file, path.extname(file)));  // Retirer l'extension
    return imageFiles;
};

router.get('/', async (req, res) => {
    const { text = 'Texte par défaut', type = 'default' } = req.query;  // Récupérer le texte et le type d'image des paramètres

    // Chemin de base pour le dossier contenant les images
    const baseImagePath = path.join(__dirname, '../creatememe');

    // Chercher l'image sans se soucier de l'extension, basé sur le type
    const imageFilePath = findImageFile(baseImagePath, type);

    // Configurations pour l'espacement
    const topPadding = 50;  // Espace blanc au-dessus du texte
    const textImageSpacing = 30;  // Espace blanc entre le texte et l'image

    // Si aucune image n'est trouvée, envoyer un message d'erreur avec les types disponibles
    if (!imageFilePath) {
        const availableTypes = getImageFiles(baseImagePath);
        res.status(400).send(`Type non supporté. Veuillez choisir parmi: ${availableTypes.join(', ')}`);
        return;
    }

    // Charger l'image
    const memeImage = await loadImage(imageFilePath);

    // Redimensionner l'image si elle est trop petite
    const maxSize = 700;  // Taille maximale pour rendre l'image plus carrée
    let memeWidth = memeImage.width;
    let memeHeight = memeImage.height;
    const aspectRatio = memeWidth / memeHeight;

    // Si l'image est trop petite, l'agrandir tout en gardant ses proportions
    if (memeHeight < maxSize || memeWidth < maxSize) {
        if (aspectRatio > 1) {  // L'image est plus large que haute
            memeWidth = maxSize;
            memeHeight = memeWidth / aspectRatio;
        } else {  // L'image est plus haute que large
            memeHeight = maxSize;
            memeWidth = memeHeight * aspectRatio;
        }
    }

    // Configurer la police du texte
    const canvasWidth = memeWidth;  // La largeur du canvas sera celle de l'image
    const ctxFont = '60px Arial';  // Police du texte

    // Créer un canvas temporaire pour mesurer la hauteur du texte
    const tempCanvas = createCanvas(canvasWidth, memeHeight);
    const tempCtx = tempCanvas.getContext('2d');
    tempCtx.font = ctxFont;
    const maxTextWidth = canvasWidth - 100;  // Marges de 50px de chaque côté

    // Diviser le texte en lignes
    const lines = wrapText(tempCtx, text, maxTextWidth);
    const textHeight = lines.length * 70;  // Hauteur du texte avec 70px entre les lignes

    // Calculer la hauteur totale du canvas
    const canvasHeight = textHeight + topPadding + memeHeight + textImageSpacing;

    // Créer le canvas final avec les dimensions ajustées
    const canvas = createCanvas(canvasWidth, canvasHeight);
    const ctx = canvas.getContext('2d');

    // Fond de l'image
    ctx.fillStyle = '#FFFFFF';  // Couleur de fond blanche (modifiable)
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Dessiner le texte centré au-dessus de l'image
    ctx.font = ctxFont;
    ctx.fillStyle = '#000000';  // Couleur du texte
    ctx.textAlign = 'center';  // Centrer le texte

    lines.forEach((line, index) => {
        const yText = topPadding + index * 70;  // Top padding + espacement de 70px entre les lignes
        ctx.fillText(line, canvasWidth / 2, yText);
    });

    // Dessiner l'image en bas du canvas
    const x = 0;  // L'image occupe tout l'espace en largeur
    const y = topPadding + textHeight + textImageSpacing;  // Positionner l'image après le texte
    ctx.drawImage(memeImage, x, y, memeWidth, memeHeight);

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
