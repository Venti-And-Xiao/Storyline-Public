const Y = require('yjs');
const { WebsocketProvider } = require('y-websocket');
const WebSocket = require('ws');

// Add WebSocket to global scope
global.WebSocket = WebSocket;

const doc = new Y.Doc();
const wsProvider = new WebsocketProvider('ws://localhost:9000', 'my-roomname', doc);

wsProvider.on('status', event => {
    console.log(event.status);
});