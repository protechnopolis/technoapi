const express = require('express');
const { GameDig } = require('gamedig');
const router = express.Router();

// Stockage des IP et timestamps pour limiter les requêtes
let ipCooldowns = {};

router.get('/', async (req, res) => {
    const { ip, port } = req.query;

    if (!ip || !port) {
        return res.status(400).json({
            error: 'Veuillez fournir les paramètres "ip" et "port".',
        });
    }

    try {
        // Effectuer la requête pour récupérer les informations du serveur avec GameDig
        const serverInfo = await GameDig.query({
            type: 'garrysmod', // Type de serveur (Garrry's Mod)
            host: ip,          // IP du serveur
            port: port,        // Port du serveur
            requestRules: true // Récupérer les règles supplémentaires pour les jeux Valve
        });

        // Retourner les informations du serveur en format JSON
        res.json({
            server_name: serverInfo.name,
            map: serverInfo.map,
            players_connected: `${serverInfo.numplayers}/${serverInfo.maxplayers}`,
            password_required: serverInfo.password ? 'Oui' : 'Non',
            ping: `${serverInfo.ping} ms`,
            version: serverInfo.version
        });
    } catch (error) {
        res.status(500).json({
            error: 'Erreur lors de la récupération des informations du serveur.',
            details: error.message,
        });
    }
});

module.exports = router;
