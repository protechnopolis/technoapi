const express = require('express');
const weather = require('weather-js');
const router = express.Router();

router.get('/', (req, res) => {
    // Récupérer les paramètres de la requête
    const { city, degreeType } = req.query;

    // Vérifier si la ville est fournie
    if (!city) {
        return res.status(400).json({ error: "Veuillez fournir le nom de la ville." });
    }

    // Vérifier si degreeType est valide
    if (!degreeType || (degreeType !== 'C' && degreeType !== 'F')) {
        return res.status(400).json({ error: "Veuillez spécifier le type de température (C ou F)." });
    }

    // Recherche de la météo
    weather.find({ search: city, degreeType: degreeType }, function(err, result) {
        if (err) {
            return res.status(500).json({ error: "Erreur lors de la récupération des données météo." });
        }

        // Vérification si des résultats ont été trouvés
        if (!result || result.length === 0) {
            return res.status(404).json({ error: "Aucune donnée météo trouvée pour cette ville." });
        }

        // Récupération des informations pertinentes
        const location = result[0].location;
        const current = result[0].current;
        const forecast = result[0].forecast;

        // Retourner les informations météo
        res.json({
            city: location.name,
            temperature: current.temperature,
            skytext: current.skytext,
            humidity: current.humidity,
            wind: current.winddisplay,
            forecast: forecast.slice(0, 3).map(f => ({
                day: f.day,
                high: f.high,
                low: f.low,
                sky: f.skytextday
            }))
        });
    });
});

module.exports = router;
