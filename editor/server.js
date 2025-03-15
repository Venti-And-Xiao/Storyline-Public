const WebSocket = require('ws');
const http = require('http');
const { setupWSConnection } = require('y-websocket/bin/utils');

const port = 1234;
const server = http.createServer();

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws, req) => {
    const docName = req.url.slice(1);
    setupWSConnection(ws, req, { docName });
});

server.listen(port, () => {
    console.log(`WebSocket server is running on ws://localhost:${port}`);
});