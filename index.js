const express = require('express');
const fs = require('fs');
const path = require('path');
const cors = require('cors'); // Import du module CORS

const app = express();
const PORT = 1062;

// Application de CORS globalement à toutes les routes
app.use(cors()); // Autorise toutes les origines, méthodes et en-têtes

// Charger les clés API VIP depuis apikeys.json dans le dossier data
const apiKeys = JSON.parse(fs.readFileSync(path.join(__dirname, 'data', 'apikeys.json'), 'utf-8'));

// Middleware pour vérifier la clé API pour les routes VIP
function validateVipKey(req, res, next) {
    const key = req.query.key; // Récupérer le paramètre "key" dans la requête
    if (!key || !apiKeys.vip.includes(key)) {
        return res.status(403).json({ error: 'Clé API invalide ou manquante.' });
    }
    next(); // Passer au middleware suivant si la clé est valide
}

// Charger toutes les routes dynamiquement depuis le dossier "routes"
fs.readdirSync('./routes').forEach(file => {
    const routePath = path.join(__dirname, 'routes', file);
    const route = require(routePath);

    // Vérifiez que chaque fichier exporte une fonction ou un routeur valide
    if (typeof route === 'function' || (typeof route === 'object' && typeof route.handle === 'function')) {
        const routeName = `/${path.parse(file).name}`;
        app.use(routeName, route);
    } else {
        console.warn(`Le fichier ${file} dans le dossier "routes" n'exporte pas un middleware ou un routeur Express valide.`);
    }
});

// Charger toutes les routes dynamiquement depuis le dossier "vip" avec validation de la clé
fs.readdirSync('./vip').forEach(file => {
    const vipRoutePath = path.join(__dirname, 'vip', file);
    const vipRoute = require(vipRoutePath);

    // Vérifiez que chaque fichier exporte une fonction ou un routeur valide
    if (typeof vipRoute === 'function' || (typeof vipRoute === 'object' && typeof vipRoute.handle === 'function')) {
        const vipRouteName = `/vip/${path.parse(file).name}`;
        app.use(vipRouteName, validateVipKey, vipRoute);
    } else {
        console.warn(`Le fichier ${file} dans le dossier "vip" n'exporte pas un middleware ou un routeur Express valide.`);
    }
});


app.set('view engine', 'ejs');
app.get('/', async (req, res) => {
    try {
        const response = await fetch('http://localhost:1062/endpoints');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const endpoints = await response.json();
        res.render('endpoints', { endpoints });
    } catch (error) {
        console.error('Error fetching endpoints:', error);
        res.status(500).send('Error fetching endpoints');
    }
});




app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});

// Gestion des erreurs globales
process.on('multipleResolves', (type, promise, reason) => { 
    console.log('[antiCrash] :: [multipleResolves]');
    console.log(type, promise, reason);
});
process.on('unhandledRejection', (reason, promise) => { 
    console.log('[antiCrash] :: [unhandledRejection]');
    console.log(promise, reason);
});
process.on('uncaughtException', (err, origin) => { 
    console.log('[antiCrash] :: [uncaughtException]');
    console.log(err, origin);
});
process.on('uncaughtExceptionMonitor', (err, origin) => { 
    console.log('[antiCrash] :: [uncaughtExceptionMonitor]');
    console.log(err, origin);
});
