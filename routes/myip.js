const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    // Obtenir l'adresse IP du client
    const clientIp = req.headers['x-forwarded-for'] || req.connection.remoteAddress;

    // Retourner l'adresse IP en réponse JSON
    res.json({ ip: clientIp });
});

module.exports = router;

