const fs = require('fs');
const path = './endpoints.json';

if (!fs.existsSync(path)) {
  console.error("Le fichier endpoints.json est introuvable !");
  process.exit(1);
}

// Charger le JSON
const endpoints = JSON.parse(fs.readFileSync(path, 'utf8'));

// Trouver le dernier numéro d'endpoint
const lastKey = Math.max(...Object.keys(endpoints).map(Number));
const newKey = lastKey + 1;

// Demander les détails pour le nouvel endpoint
const readline = require('readline');
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

const questions = [
  "Lien de l'API : ",
  "Description de l'API : ",
  "Exemple d'URL : ",
  "Titre : ",
  "Méthode (GET/POST) : ",
  "Paramètres (séparés par une virgule, laisser vide si aucun) : "
];

let answers = [];

const askQuestion = (index) => {
  if (index < questions.length) {
    rl.question(questions[index], (answer) => {
      answers.push(answer);
      askQuestion(index + 1);
    });
  } else {
    // Construire le nouvel endpoint
    const [link, description, example, title, method, parameters] = answers;
    endpoints[newKey] = {
      link,
      description,
      example,
      title,
      parameters: parameters ? parameters.split(',').map(param => param.trim()) : [],
      method: method.toUpperCase()
    };

    // Écrire les changements dans le fichier
    fs.writeFileSync(path, JSON.stringify(endpoints, null, 2), 'utf8');
    console.log(`Nouvel endpoint ajouté avec succès sous la clé ${newKey} !`);
    rl.close();
  }
};

askQuestion(0);
