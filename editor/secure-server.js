#!/usr/bin/env node

const WebSocket = require('ws')
const https = require('https')
const fs = require('fs')
const setupWSConnection = require('./utils.cjs').setupWSConnection

const { canJoin } = require('./access.cjs')
const secret = process.env.STORYLINE_EDITOR_SECRET
if (!secret || Buffer.byteLength(secret) < 32) {
  throw new Error('Configure the same STORYLINE_EDITOR_SECRET (32 bytes or longer) in the API and editor')
}

const host = process.env.HOST || '0.0.0.0'
const port = Number(process.env.PORT || '9000')

// 加载SSL证书和私钥
const server = https.createServer({
  cert: fs.readFileSync(process.env.STORYLINE_EDITOR_CERT || '/ssl/cert.pem'),
  key: fs.readFileSync(process.env.STORYLINE_EDITOR_KEY || '/ssl/cert.key')
}, (_request, response) => {
  response.writeHead(200, { 'Content-Type': 'text/plain' })
  response.end('okay')
})

const wss = new WebSocket.Server({
  server,
  verifyClient ({ req }, done) {
    done(canJoin(req, secret), 403)
  }
})
wss.on('connection', (conn, req) => {
  setupWSConnection(conn, req).catch(error => {
    console.error('Failed to open collaboration connection.', error)
    conn.terminate()
  })
})

server.listen(port, host, () => {
  console.log(`running at 'https://${host}' on port ${server.address().port}`)
})
