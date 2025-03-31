#!/usr/bin/env node

const WebSocket = require('ws')
const https = require('https')
const fs = require('fs')
const number = require('lib0/number')
const wss = new WebSocket.Server({ noServer: true })
const setupWSConnection = require('./utils.cjs').setupWSConnection

const host = process.env.HOST || '0.0.0.0'
const port = number.parseInt(process.env.PORT || '9000')

// 加载SSL证书和私钥
const server = https.createServer({
  cert: fs.readFileSync('/ssl/cert.pem'),
  key: fs.readFileSync('/ssl/cert.key')
}, (_request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/plain' })
  response.end('okay')
})

wss.on('connection', setupWSConnection)

server.on('upgrade', (request, socket, head) => {
  // You may check auth of request here..
  // Call `wss.HandleUpgrade` *after* you checked whether the client has access
  // (e.g. by checking cookies, or url parameters).
  // See https://github.com/websockets/ws#client-authentication
  wss.handleUpgrade(request, socket, head, /** @param {any} ws */ ws => {
    wss.emit('connection', ws, request)
  })
})

server.listen(port, host, () => {
  console.log(`running at 'https://${host}' on port ${port}`)
})