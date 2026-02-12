const express = require('express');
const { GameDig } = require('gamedig');
const router = express.Router();

router.get('/', async (req, res) => {
    const { ip, port } = req.query;

    if (!ip || !port) {
        return res.status(400).json({
            error: 'Veuillez fournir les paramètres "ip" et "port" (exemple: ?ip=185.206.151.150&port=25565).',
        });
    }

    try {
        // Essayer de récupérer les informations du serveur Java (Minecraft)
        const serverInfoJava = await GameDig.query({
            type: 'minecraft', // Type de serveur Minecraft (Java Edition)
            host: ip,          // IP du serveur
            port: port,        // Port du serveur
        });

        return res.json(serverInfoJava);
    } catch (errorJava) {
        // Si la tentative Java échoue, essayer pour Minecraft Bedrock Edition
        try {
            const serverInfoMbe = await GameDig.query({
                type: 'mbe', // Type de serveur Minecraft Bedrock Edition (modifié en mbe)
                host: ip,    // IP du serveur
                port: port,  // Port du serveur
            });

            return res.json(serverInfoMbe);
        } catch (errorMbe) {
            res.status(500).json({
                error: 'Erreur lors de la récupération des informations du serveur.',
                details: errorJava.message || errorMbe.message,
            });
        }
    }
});

module.exports = router;
