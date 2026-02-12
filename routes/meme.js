const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const fs = require('fs');
const path = require('path');
const router = express.Router();

const memeDataFilePath = path.join(__dirname, '../memeData.json'); // Le fichier JSON est maintenant à la racine

// Fonction pour obtenir l'heure actuelle en format YYYYMMDDHH
function getCurrentHour() {
    const now = new Date();
    return `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getHours()).padStart(2, '0')}`;
}

// Fonction pour obtenir une image aléatoire dans le dossier ../memes
function getRandomImage() {
    const memeFolder = path.join(__dirname, '../memes');
    const files = fs.readdirSync(memeFolder);
    const randomFile = files[Math.floor(Math.random() * files.length)];
    return path.join(memeFolder, randomFile);
}

// Fonction pour lire ou initialiser les données JSON
function readOrInitializeMemeData() {
    if (!fs.existsSync(memeDataFilePath)) {
        return { lastUpdatedHour: null, memePath: null };
    }
    const data = fs.readFileSync(memeDataFilePath, 'utf-8');
    return JSON.parse(data);
}

// Fonction pour enregistrer les données JSON
function saveMemeData(memeData) {
    fs.writeFileSync(memeDataFilePath, JSON.stringify(memeData), 'utf-8');
}

// Fonction pour obtenir l'image actuelle à utiliser
function getCurrentMeme() {
    const currentHour = getCurrentHour();
    let memeData = readOrInitializeMemeData();

    // Vérifier si l'heure a changé ou si aucun mème n'est encore enregistré
    if (currentHour !== memeData.lastUpdatedHour) {
        memeData.memePath = getRandomImage();
        memeData.lastUpdatedHour = currentHour;
        saveMemeData(memeData);
    }

    return memeData.memePath;
}

router.get('/', async (req, res) => {
    const width = 2000;
    const height = 2000;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    // Rendre le fond transparent
    ctx.clearRect(0, 0, width, height);

    // Charger et afficher l'image aléatoire
    try {
        const currentMemePath = getCurrentMeme();
        const memeImage = await loadImage(currentMemePath);

        // Redimensionner l'image pour qu'elle occupe presque tout l'espace
        const padding = 2; // Espace très mince autour de l'image
        let memeWidth, memeHeight;

        // Calculer les ratios pour ajuster le mème à l'espace disponible
        const widthRatio = (width - padding * 2) / memeImage.width;
        const heightRatio = (height - padding * 2) / memeImage.height;
        const scale = Math.min(widthRatio, heightRatio);

        memeWidth = memeImage.width * scale;
        memeHeight = memeImage.height * scale;

        // Centrer le mème dans le canvas
        const memeX = (width - memeWidth) / 2;
        const memeY = (height - memeHeight) / 2;

        ctx.drawImage(memeImage, memeX, memeY, memeWidth, memeHeight);
    } catch (error) {
        console.error('Erreur lors du chargement de l\'image aléatoire:', error.message);
    }

    // Retourner l'image générée
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
