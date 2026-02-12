const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const axios = require('axios');
const sharp = require('sharp');
const path = require('path');
const router = express.Router();

async function loadImageFromURL(url) {
    try {
        const response = await axios({ url, responseType: 'arraybuffer' });
        const buffer = Buffer.from(response.data);
        return await loadImage(buffer);
    } catch (error) {
        console.error(`Erreur chargement image : ${url}`, error.message);
        return null;
    }
}

router.get('/', async (req, res) => {
    const {
        nom = '',
        prenom = '',
        sexe = '',
        date_naissance = '',
        nationalite = '',
        lieu_naissance = '',
        photo = '',
    } = req.query;

    const width = 1250;
    const height = 800;
    const canvas = createCanvas(width, height);
    const ctx = canvas.getContext('2d');

    const backgroundPath = path.join(__dirname, '../data/id.jpg');
    const backgroundImage = await loadImage(backgroundPath);
    ctx.drawImage(backgroundImage, 0, 0, width, height);

    // Photo à gauche
    if (photo) {
        try {
            const response = await axios({ url: photo, responseType: 'arraybuffer' });
            const processedPhoto = await sharp(Buffer.from(response.data))
                .resize(280, 360)
                .png()
                .toBuffer();
            const photoImage = await loadImage(processedPhoto);
            ctx.drawImage(photoImage, 100, 200, 280, 360);
        } catch (err) {
            console.error('Erreur photo :', err.message);
        }
    }

    // Infos d'identité
    ctx.fillStyle = '#001F5B';
    ctx.textAlign = 'left';
    ctx.font = 'bold 28px sans-serif';

    const startX = 420;
    let y = 240;
    const lineHeight = 50;

    ctx.fillText('NOM : ' + nom.toUpperCase(), startX, y); y += lineHeight;
    ctx.fillText('Prénom : ' + prenom, startX, y); y += lineHeight;
    ctx.fillText('Sexe : ' + sexe, startX, y); y += lineHeight;
    ctx.fillText('Né(e) le : ' + date_naissance, startX, y); y += lineHeight;
    ctx.fillText('Nationalité : ' + nationalite, startX, y); y += lineHeight;
    ctx.fillText('Lieu de naissance : ' + lieu_naissance, startX, y); y += lineHeight;

    // Signature en bas à droite
    const signatureText = `${prenom} ${nom}`;
    ctx.font = 'italic 36px cursive'; // style manuscrit
    ctx.fillStyle = '#000000';
    ctx.textAlign = 'right';
    ctx.fillText(signatureText, width - 60, height - 60);

    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
