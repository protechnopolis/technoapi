const express = require('express');
const axios = require('axios');
const router = express.Router();

// Fonction récursive pour construire un arbre textuel
async function buildTree(owner, repoName, path = '', prefix = '') {
    const url = `https://api.github.com/repos/${owner}/${repoName}/contents/${path}`;
    try {
        const response = await axios.get(url, {
            headers: { 'Accept': 'application/vnd.github.v3+json' }
        });

        let tree = '';
        for (let i = 0; i < response.data.length; i++) {
            const item = response.data[i];
            const isLast = i === response.data.length - 1;
            const connector = isLast ? '└── ' : '├── ';
            const nextPrefix = isLast ? `${prefix}    ` : `${prefix}│   `;

            tree += `${prefix}${connector}${item.name}\n`;
            if (item.type === 'dir') {
                tree += await buildTree(owner, repoName, item.path, nextPrefix); // Récursion pour sous-dossiers
            }
        }
        return tree;
    } catch (error) {
        console.error(`Erreur lors de la récupération des fichiers pour '${path}':`, error.message);
        return `${prefix}└── [Erreur: Impossible d'accéder au contenu]\n`;
    }
}

// Route principale
router.get('/', async (req, res) => {
    const { repo } = req.query;

    if (!repo) {
        return res.status(400).json({ error: "Le paramètre 'repo' est requis. Fournissez un lien vers un dépôt GitHub." });
    }

    const regex = /^https:\/\/github\.com\/([^/]+)\/([^/]+)(\/.*)?$/;
    const match = repo.match(regex);
    if (!match) {
        return res.status(400).json({ error: "Le lien fourni n'est pas un lien valide vers un dépôt GitHub." });
    }

    const owner = match[1];
    const repoName = match[2];

    try {
        const githubApiBaseUrl = `https://api.github.com/repos/${owner}/${repoName}`;

        // Récupérer les informations principales
        const repoInfo = await axios.get(githubApiBaseUrl, {
            headers: { 'Accept': 'application/vnd.github.v3+json' }
        });

        // Récupérer les branches
        const branches = await axios.get(`${githubApiBaseUrl}/branches`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' }
        });

        // Récupérer les contributeurs
        const contributors = await axios.get(`${githubApiBaseUrl}/contributors`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' }
        });

        // Récupérer les releases
        const releases = await axios.get(`${githubApiBaseUrl}/releases`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' }
        });

        // Récupérer les tags
        const tags = await axios.get(`${githubApiBaseUrl}/tags`, {
            headers: { 'Accept': 'application/vnd.github.v3+json' }
        });

        // Construire l'arbre des fichiers sous forme textuelle
        const fileTree = await buildTree(owner, repoName);

        // Préparer la réponse
        const result = {
            name: repoInfo.data.name,
            owner: {
                login: repoInfo.data.owner.login,
                avatar_url: repoInfo.data.owner.avatar_url,
                html_url: repoInfo.data.owner.html_url,
                type: repoInfo.data.owner.type
            },
            description: repoInfo.data.description || "Pas de description.",
            url: repoInfo.data.html_url,
            stars: repoInfo.data.stargazers_count,
            forks: repoInfo.data.forks_count,
            open_issues: repoInfo.data.open_issues_count,
            watchers: repoInfo.data.watchers_count,
            language: repoInfo.data.language || "Non spécifiée",
            topics: repoInfo.data.topics || [],
            license: repoInfo.data.license ? repoInfo.data.license.name : "Aucune licence",
            default_branch: repoInfo.data.default_branch,
            created_at: repoInfo.data.created_at,
            updated_at: repoInfo.data.updated_at,
            pushed_at: repoInfo.data.pushed_at,
            branches: branches.data.map(branch => ({
                name: branch.name,
                commit: branch.commit.sha
            })),
            contributors: contributors.data.map(contributor => ({
                login: contributor.login,
                contributions: contributor.contributions,
                avatar_url: contributor.avatar_url,
                profile: contributor.html_url
            })),
            releases: releases.data.map(release => ({
                name: release.name,
                tag_name: release.tag_name,
                published_at: release.published_at,
                url: release.html_url
            })),
            tags: tags.data.map(tag => ({
                name: tag.name,
                commit_sha: tag.commit.sha
            })),
            file_tree: fileTree
        };

        res.json(result);
    } catch (error) {
        console.error('Erreur lors de la récupération des informations du dépôt :', error.message);

        if (error.response && error.response.status === 404) {
            return res.status(404).json({ error: "Le dépôt GitHub spécifié est introuvable." });
        }

        res.status(500).json({ error: "Une erreur est survenue lors du traitement de la requête." });
    }
});

module.exports = router;
