const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {
    // Simulate a service being down
    res.status(503).send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <title>Service Unavailable</title>
            <style>
                body {
                    font-family: Arial, sans-serif;
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    height: 100vh;
                    margin: 0;
                    background-color: #f5f5f5;
                }
                .container {
                    text-align: center;
                }
                h1 {
                    font-size: 48px;
                    color: #333;
                }
                p {
                    font-size: 18px;
                    color: #666;
                }
            </style>
        </head>
        <body>
            <div class="container">
                <h1>Service Unavailable</h1>
                <p>The website you are trying to reach is currently down for maintenance or is experiencing issues.</p>
                <p>Please try again later.</p>
            </div>
        </body>
        </html>
    `);
});

module.exports = router;
