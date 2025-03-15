const WebSocket = require('ws');

const wss = new WebSocket.Server({ port: 8080 });

wss.on('connection', function connection(ws) {
    ws.on('message', function incoming(message) {
        console.log('received: %s', message);
        // Echo the received message back to the client
        ws.send(`You said: ${message}`);
    });

    ws.send('Welcome to the WebSocket server!');
});