const test = require('node:test')
const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')
const decoding = require('lib0/decoding')
const sync = require('y-protocols/sync')
const Y = require('yjs')
const { setupWSConnection, setPersistence, getPersistence, docs } = require('./utils.cjs')

test('the first sync advertises the saved document after async loading', async t => {
  const original = getPersistence()
  const pending = Promise.withResolvers()
  const messages = []
  const socket = Object.assign(new EventEmitter(), {
    readyState: 1,
    pause () { this.paused = true },
    resume () { this.paused = false },
    send (data) { messages.push(data) },
    close () {}
  })
  t.after(() => {
    socket.emit('close')
    setPersistence(original)
  })
  setPersistence({
    async bindState (name, doc) {
      await pending.promise
      doc.getText('content').insert(0, 'Saved draft')
    },
    async writeState () {}
  })

  const ready = setupWSConnection(socket, { url: '/script-1' })
  await Promise.resolve()
  assert.equal(socket.paused, true)
  assert.equal(messages.length, 0)
  pending.resolve()
  await ready
  assert.equal(socket.paused, false)
  const decoder = decoding.createDecoder(messages.at(-1))
  assert.equal(decoding.readVarUint(decoder), 0)
  assert.equal(decoding.readVarUint(decoder), sync.messageYjsSyncStep1)
  assert.deepEqual(decoding.readVarUint8Array(decoder), Y.encodeStateVector(docs.get('script-1')))
})

test('collaboration grants are scoped to the script and expire', () => {
  const { canJoin } = require('./access.cjs')
  const { createHmac, randomBytes } = require('node:crypto')
  const secret = randomBytes(32)
  const expires = 1900000000
  const signature = createHmac('sha256', secret).update('script-10:' + expires).digest('hex')
  const headers = { 'sec-websocket-protocol': 'storyline-v1, ' + expires + '.' + signature }
  assert.equal(canJoin({ url: '/script-10', headers }, secret, expires - 1), true)
  assert.equal(canJoin({ url: '/script-10', headers }, secret, expires), false)
  assert.equal(canJoin({ url: '/script-11', headers }, secret, expires - 1), false)
  assert.equal(canJoin({ url: '/script-10', headers: {} }, secret, expires - 1), false)
})
