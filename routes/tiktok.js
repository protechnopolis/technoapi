const express = require('express');
const { createCanvas, loadImage } = require('canvas');
const path = require('path');
const router = express.Router();

router.get('/', async (req, res) => {
    // Récupérer les paramètres de requête
    const {
        username = 'user123',
        followers = '0',
        following = '0',
        likes = '0'
    } = req.query;

    // Charger les parties supérieure et intermédiaire de l'écran de compte TikTok banni
    const topPartPath = path.join(__dirname, '../data/tiktok1.png');
    const middlePartPath = path.join(__dirname, '../data/tiktok2.png');
    const topPart = await loadImage(topPartPath);
    const middlePart = await loadImage(middlePartPath);

    // Définir les dimensions du canvas
    const topPartWidth = topPart.width;
    const topPartHeight = topPart.height;
    const middlePartHeight = middlePart.height;
    const blackSectionHeight = 100; // Hauteur réduite de la section noire entre les images
    const blackFooterHeight = 120; // Hauteur réduite de la section noire sous la deuxième image
    const canvasHeight = topPartHeight + blackSectionHeight + middlePartHeight + blackFooterHeight;

    const canvas = createCanvas(topPartWidth, canvasHeight);
    const ctx = canvas.getContext('2d');

    // Dessiner la partie supérieure du compte TikTok banni
    ctx.drawImage(topPart, 0, 0, topPartWidth, topPartHeight);

    // Dessiner la section noire pour les informations supplémentaires
    ctx.fillStyle = '#101010'; // Fond gris foncé/noir
    ctx.fillRect(0, topPartHeight, topPartWidth, blackSectionHeight); // Hauteur de la section noire

    // Définir les propriétés du texte pour le nom d'utilisateur
    ctx.font = '20px Arial'; // Police normale pour le nom d'utilisateur
    ctx.fillStyle = '#ffffff'; // Texte blanc
    ctx.textAlign = 'center';

    // Dessiner le nom d'utilisateur
    ctx.fillText(`@${username}`, topPartWidth / 2, topPartHeight + 25); // Espace réduit pour la séparation

    // Définir la police pour les comptes
    ctx.font = 'bold 16px Arial'; // Gras pour les comptes
    ctx.fillText(following, topPartWidth / 4, topPartHeight + 60); // Nombre d'abonnements
    ctx.fillText(followers, topPartWidth / 2, topPartHeight + 60); // Nombre d'abonnés
    ctx.fillText(likes, (3 * topPartWidth) / 4, topPartHeight + 60); // Nombre de mentions j'aime

    // Définir une police plus petite pour les étiquettes
    ctx.font = '14px Arial'; // Police plus petite pour les étiquettes
    ctx.fillText('Suivis', topPartWidth / 4, topPartHeight + 80);
    ctx.fillText('Followers', topPartWidth / 2, topPartHeight + 80);
    ctx.fillText('J\'aimes', (3 * topPartWidth) / 4, topPartHeight + 80);

    // Dessiner la partie intermédiaire sous la section noire
    ctx.drawImage(middlePart, 0, topPartHeight + blackSectionHeight, topPartWidth, middlePartHeight);

    // Dessiner la section noire du pied de page sous la deuxième image
    ctx.fillStyle = '#101010'; // Fond gris foncé/noir
    ctx.fillRect(0, topPartHeight + blackSectionHeight + middlePartHeight, topPartWidth, blackFooterHeight);

    // Définir les propriétés du texte pour le pied de page
    ctx.fillStyle = '#cccccc'; // Texte gris clair
    ctx.textAlign = 'center';

    // Dessiner l'espace avant le texte du pied de page
    ctx.font = '16px Arial'; // Taille de police pour l'espace
    ctx.fillText('', topPartWidth / 2, topPartHeight + blackSectionHeight + middlePartHeight + 20); // Espace réduit

    // Dessiner le titre du pied de page
    ctx.font = 'bold 14px Arial'; // Taille de police plus petite pour le titre
    ctx.fillText('Compte banni', topPartWidth / 2, topPartHeight + blackSectionHeight + middlePartHeight + 40);

    // Dessiner le sous-titre du pied de page
    ctx.font = '10px Arial'; // Taille de police pour le sous-titre (texte plus petit)
    ctx.fillText(`Le compte ${username} n'est plus disponible`, topPartWidth / 2, topPartHeight + blackSectionHeight + middlePartHeight + 60);

    // Définir l'en-tête de la réponse sur image/png
    res.setHeader('Content-Type', 'image/png');
    canvas.pngStream().pipe(res);
});

module.exports = router;
