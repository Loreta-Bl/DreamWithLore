/**
 * DreamWithLore - One server for site + API (no CORS)
 * Run: node server.js
 * Then open: http://localhost:8080  (index.html, admin.html)
 * API is at http://localhost:8080/api (proxied to json-server on 3000)
 */

const express = require('express');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');
const { spawn } = require('child_process');

const PORT = Number(process.env.PORT) || 8080;
const JSON_SERVER_PORT = Number(process.env.JSON_SERVER_PORT) || 3000;

const app = express();

// Static files (HTML, CSS, JS, images)
app.use(express.static(path.join(__dirname)));

// Proxy /api to json-server
app.use('/api', createProxyMiddleware({
    target: `http://localhost:${JSON_SERVER_PORT}`,
    changeOrigin: true,
    pathRewrite: { '^/api': '' }
}));

// Start json-server in background, then start main server after short delay
const jsonServer = spawn('npx', ['json-server', 'db.json', '--port', String(JSON_SERVER_PORT)], {
    cwd: __dirname,
    stdio: 'inherit',
    shell: true
});
jsonServer.on('error', (err) => console.error('json-server error:', err));

setTimeout(() => {
    app.listen(PORT, () => {
        console.log('');
        console.log('  DreamWithLore server');
        console.log('  -----------------');
        console.log('  Site:  http://localhost:' + PORT);
        console.log('  Admin: http://localhost:' + PORT + '/admin.html');
        console.log('  API:   http://localhost:' + PORT + '/api');
        console.log('');
    });
}, 2500);
