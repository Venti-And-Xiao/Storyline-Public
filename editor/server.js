const fs = require('fs');
const https = require('https');
const WebSocket = require('ws');
const { setupWSConnection } = require('y-websocket/bin/utils');

const port = 1234;
const server = https.createServer({
    cert: fs.readFileSync('server.cert'),
    key: fs.readFileSync('server.key')
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws, req) => {
    const docName = req.url.slice(1);
    setupWSConnection(ws, req, { docName });
});

server.listen(port, () => {
    console.log(`Secure WebSocket server is running on wss://localhost:${port}`);
});