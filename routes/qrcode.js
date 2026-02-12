const express = require('express');
const qr = require('qr-image');
const router = express.Router();

// Route pour générer un QR code
router.get('/', (req, res) => {
    const { content, type = 'png', size = 5, margin = 4 } = req.query; // Récupère le paramètre "content" et des valeurs par défaut

    // Vérifier si le paramètre "content" est fourni
    if (!content) {
        return res.status(400).json({ error: 'Le paramètre "content" est requis.' });
    }

    // Options pour générer le QR code
    const options = {
        type: type,  // Le type d'image (png, svg, pdf, eps)
        size: parseInt(size),  // Taille du QR code
        margin: parseInt(margin),  // Marge autour du QR code
    };

    try {
        // Générer le QR code en fonction des options
        const qrCode = qr.imageSync(content, options);
        
        // Définir le type MIME de la réponse selon le format de l'image demandé
        if (type === 'svg') {
            res.setHeader('Content-Type', 'image/svg+xml');
            res.send(qrCode);  // Envoie l'image SVG
        } else if (type === 'pdf' || type === 'eps') {
            res.setHeader('Content-Type', `application/${type}`);
            res.send(qrCode);  // Envoie l'image PDF ou EPS
        } else {
            res.setHeader('Content-Type', 'image/png');
            res.send(qrCode);  // Envoie l'image PNG
        }
    } catch (error) {
        // En cas d'erreur, renvoie une réponse avec un message d'erreur
        res.status(500).json({ error: 'Erreur lors de la génération du QR code.' });
    }
});

module.exports = router;
