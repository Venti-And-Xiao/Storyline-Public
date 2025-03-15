const WebSocket = require('ws');

const ws = new WebSocket('wss://localhost:1234');

ws.on('open', function open() {
    console.log('Connected to the server');
    ws.send('Hello Server!');
});

ws.on('message', function incoming(data) {
    console.log('Received from server: %s', data);
});

ws.on('close', function close() {
    console.log('Disconnected from the server');
});

ws.on('error', function error(err) {
    console.error('WebSocket error: %s', err.message);
});