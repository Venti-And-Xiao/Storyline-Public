const { createHmac, timingSafeEqual } = require('node:crypto')

// Use a separate, short-lived room grant. Neither the login token nor the
// grant belongs in the WebSocket URL, as URLs are commonly logged.
function canJoin (request, secret, now = Math.floor(Date.now() / 1000)) {
  const path = /^\/((script|flow|board)-[1-9][0-9]{0,19})$/.exec(request.url)
  const protocols = (request.headers['sec-websocket-protocol'] || '').split(/,\s*/)
  if (!path || protocols.length !== 2) return false
  const legacyScript = protocols[0] === 'storyline-v1' && path[2] === 'script'
  if (protocols[0] !== 'storyline-v2' && !legacyScript) return false
  const ticket = /^(\d{10})\.([a-f0-9]{64})$/.exec(protocols[1])
  if (!ticket || Number(ticket[1]) <= now) return false
  const signature = createHmac('sha256', secret).update(path[1] + ':' + ticket[1]).digest()
  return timingSafeEqual(signature, Buffer.from(ticket[2], 'hex'))
}

module.exports = { canJoin }
