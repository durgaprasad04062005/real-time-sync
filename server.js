/**
 * server.js — Local development server only
 *
 * NOTE: This server is NOT needed for Netlify deployment.
 * The frontend uses Firebase Auth + Firestore directly (client-side SDK),
 * which works perfectly on Netlify static hosting without any backend server.
 *
 * Run this only for local testing: node server.js
 */

const express = require('express');
const path = require('path');
const cors = require('cors');

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// Serve index.html for all routes (SPA fallback)
app.use((req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Local dev server running at http://localhost:${PORT}`);
    console.log('Note: Auth and database are handled by Firebase — no MySQL needed.');
});
