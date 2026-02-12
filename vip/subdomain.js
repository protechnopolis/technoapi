const express = require('express');
const axios = require('axios');
const dns = require('dns');
const router = express.Router();

// Function to determine IP type (IPv4 or IPv6)
function getIpType(ip) {
    if (ip.includes(':')) {
        return 'AAAA'; // IPv6
    } else {
        return 'A'; // IPv4
    }
}

// Function to check if the input is a valid domain (including subdomains)
function isDomain(target) {
    return !/^\d/.test(target); // If it doesn't start with a number, it's likely a domain
}

// Function to check if the input is a valid IP address
function isValidIp(target) {
    return /^(\d{1,3}\.){3}\d{1,3}$/.test(target) || /^[0-9a-fA-F:]+$/.test(target);
}

// Route to create a subdomain via Cloudflare
router.get('/', async (req, res) => {
    // Get subdomain, target (IP or domain), and proxied flag from the query parameters
    const subdomain = req.query.subdomain;
    const baseDomain = 'weblink.ovh';
    const target = req.query.target; // The target (domain/subdomain/IP)
    const proxied = req.query.proxied === 'true'; // Convert proxied flag to boolean

    // Check if the subdomain is provided
    if (!subdomain) {
        return res.status(400).json({ error: 'Please provide a subdomain name (e.g., ?subdomain=test).' });
    }

    // Check if the target (IP or domain) is provided
    if (!target) {
        return res.status(400).json({ error: 'Please provide a valid target address (domain, subdomain, IPv4 or IPv6).' });
    }

    // Check if the target is a valid domain, subdomain, or IP
    let dnsType = '';
    let content = target;

    if (isDomain(target)) {
        dnsType = 'CNAME'; // Use CNAME for domains (do not append IP)
    } else if (isValidIp(target)) {
        dnsType = getIpType(target); // Determine IP type (A or AAAA)
    } else {
        return res.status(400).json({ error: 'The provided target is neither a valid domain nor a valid IP address. Please provide a valid IP or domain.' });
    }

    const fullDomain = `${subdomain}.${baseDomain}`;

    // Cloudflare API Configuration
    const zoneId = '9647d240f1a72d6056d16fe22797951f';
    const apiToken = 'bGjQRC7K9BUKegZ_QB1LST-T95aMMTNf6BOiiZ5A';

    try {
        // If it's a domain, resolve its IP address (no changes needed for CNAME)
        if (isDomain(target)) {
            content = target; // Keep the domain as is for CNAME
        } else if (isValidIp(target)) {
            // IP is already valid, no changes needed
        }

        // Call Cloudflare API to create the DNS record
        const response = await axios.post(
            `https://api.cloudflare.com/client/v4/zones/${zoneId}/dns_records`,
            {
                type: dnsType, // A or AAAA for IP, CNAME for domain
                name: fullDomain,
                content: content, // IP address or domain (no IP behind domain for CNAME)
                ttl: 1, // Auto TTL
                proxied: proxied // Set the proxied flag as requested
            },
            {
                headers: {
                    Authorization: `Bearer ${apiToken}`,
                    'Content-Type': 'application/json'
                }
            }
        );

        if (response.data.success) {
            const proxiedStatus = proxied ? 'proxied' : 'not proxied';

            // Return detailed response in JSON
            res.json({
                message: `The subdomain \`${fullDomain}\` was successfully created! 🎉`,
                details: {
                    subdomain: fullDomain,
                    baseDomain: baseDomain,
                    target: content,
                    dnsType: dnsType,
                    proxied: proxiedStatus,
                    creationTimestamp: new Date().toISOString()
                }
            });
        } else {
            res.status(500).json({ error: `An error occurred: ${response.data.errors[0]?.message || 'Unknown error'}` });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'An error occurred while creating the subdomain.' });
    }
});

module.exports = router;
