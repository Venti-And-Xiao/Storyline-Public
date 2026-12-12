const test = require('node:test')
const assert = require('node:assert/strict')
const { EventEmitter } = require('node:events')
const decoding = require('lib0/decoding')
const encoding = require('lib0/encoding')
const sync = require('y-protocols/sync')
const awareness = require('y-protocols/awareness')
const Y = require('yjs')
const { setupWSConnection, setPersistence, getPersistence, docs } = require('./utils.cjs')

function usePersistence (t, storage) {
  const original = getPersistence()
  setPersistence(storage)
  t.after(async () => {
    setPersistence(original)
    for (const doc of docs.values()) {
      for (const conn of doc.conns.keys()) conn.emit('close')
      await doc.flush
      if (!doc.isDestroyed) {
        clearTimeout(doc.idleTimer)
        docs.delete(doc.name)
        doc.destroy()
      }
    }
  })
}

function socket (protocol = 'storyline-v2') {
  return Object.assign(new EventEmitter(), {
    protocol,
    messages: [],
    readyState: 1,
    pause () { this.paused = true },
    resume () { this.paused = false },
    send (data) { this.messages.push(data) },
    close () { this.readyState = 3 }
  })
}

test('the first sync advertises the saved document after async loading', async t => {
  const pending = Promise.withResolvers()
  const client = socket('storyline-v1')
  usePersistence(t, {
    async bindState (name, doc) {
      await pending.promise
      doc.getText('content').insert(0, 'Saved draft')
    },
    async writeState () {}
  })

  const ready = setupWSConnection(client, { url: '/script-1' })
  await Promise.resolve()
  assert.equal(client.paused, true)
  assert.equal(client.messages.length, 0)
  pending.resolve()
  await ready
  assert.equal(client.paused, false)
  const decoder = decoding.createDecoder(client.messages.at(-1))
  assert.equal(decoding.readVarUint(decoder), 0)
  assert.equal(decoding.readVarUint(decoder), sync.messageYjsSyncStep1)
  assert.deepEqual(decoding.readVarUint8Array(decoder), Y.encodeStateVector(docs.get('script-1')))
})

test('v2 collaborators exchange standard Yjs updates without changing legacy drafts', async t => {
  const room = { url: '/script-2' }
  const legacy = socket('storyline-v1')
  const first = socket()
  const second = socket()
  const loads = []
  usePersistence(t, {
    async bindState (name, doc) {
      loads.push(name)
      if (name === 'script-2') doc.getText('content').insert(0, 'Legacy draft')
    },
    async writeState () {}
  })
  await Promise.all([legacy, first, second].map(conn => setupWSConnection(conn, room)))
  assert.deepEqual(loads, ['script-2', 'v2-script-2'])
  const from = new Y.Doc()
  const to = new Y.Doc()
  t.after(() => { from.destroy(); to.destroy() })
  from.getText('content').insert(0, '协同编辑')
  const encoder = encoding.createEncoder()
  encoding.writeVarUint(encoder, 0)
  sync.writeUpdate(encoder, Y.encodeStateAsUpdate(from))
  first.emit('message', encoding.toUint8Array(encoder))
  const decoder = decoding.createDecoder(second.messages.at(-1))
  assert.equal(decoding.readVarUint(decoder), 0)
  sync.readSyncMessage(decoder, encoding.createEncoder(), to, second)
  assert.equal(to.getText('content').toString(), '协同编辑')
  assert.equal(docs.get('script-2').getText('content').toString(), 'Legacy draft')
})

test('the last disconnect keeps a transient room for one minute, restarting on reconnect', async t => {
  t.mock.timers.enable({ apis: ['setTimeout'] })
  usePersistence(t, null)
  const room = { url: '/script-3' }
  const first = socket()
  const second = socket()
  await setupWSConnection(first, room)
  const doc = docs.get('v2-script-3')
  first.emit('close')
  t.mock.timers.tick(59000)
  await setupWSConnection(second, room)
  t.mock.timers.tick(2000)
  assert.equal(docs.get('v2-script-3'), doc)
  assert.equal(doc.isDestroyed, false)
  second.emit('error', new Error('disconnected'))
  second.emit('close')
  t.mock.timers.tick(59999)
  assert.equal(docs.get('v2-script-3'), doc)
  t.mock.timers.tick(1)
  assert.equal(docs.has('v2-script-3'), false)
  assert.equal(doc.isDestroyed, true)
})

test('rejoining during a pending save keeps the live document and serializes the final save', async t => {
  const writing = Promise.withResolvers()
  const finish = Promise.withResolvers()
  const snapshots = []
  const room = { url: '/script-4' }
  const first = socket()
  const second = socket()
  usePersistence(t, {
    async bindState () {},
    async writeState (name, doc) {
      snapshots.push(doc.getText('content').toString())
      writing.resolve()
      await finish.promise
    }
  })
  await setupWSConnection(first, room)
  const doc = docs.get('v2-script-4')
  doc.getText('content').insert(0, 'A')
  first.emit('close')
  await writing.promise
  try {
    await setupWSConnection(second, room)
    assert.equal(docs.get('v2-script-4'), doc)
    doc.getText('content').insert(1, 'B')
    second.emit('close')
    assert.deepEqual(snapshots, ['A'])
  } finally {
    finish.resolve()
  }
  await doc.flush
  assert.deepEqual(snapshots, ['A', 'AB'])
  assert.equal(doc.isDestroyed, true)
  assert.equal(docs.has('v2-script-4'), false)
})

test('a failed load closes all waiters without saving and the next connection retries', async t => {
  t.mock.method(console, 'error', () => {})
  const room = { url: '/script-5' }
  let attempts = 0
  let writes = 0
  usePersistence(t, {
    async bindState (name, doc) {
      if (++attempts === 1) throw new Error('load failed')
      doc.getText('content').insert(0, 'Restored')
    },
    async writeState () { writes++ }
  })
  const first = socket()
  const second = socket()
  await Promise.all([first, second].map(conn => setupWSConnection(conn, room)))
  assert.equal(first.readyState, 3)
  assert.equal(second.readyState, 3)
  assert.equal(docs.has('v2-script-5'), false)
  assert.equal(writes, 0)
  await setupWSConnection(socket(), room)
  assert.equal(attempts, 2)
  assert.equal(docs.get('v2-script-5').getText('content').toString(), 'Restored')
})

test('a failed save keeps the draft and retries before releasing the room', async t => {
  t.mock.method(console, 'error', () => {})
  t.mock.timers.enable({ apis: ['setTimeout'] })
  let attempts = 0
  usePersistence(t, {
    async bindState () {},
    async writeState () {
      if (++attempts === 1) throw new Error('save failed')
    }
  })
  const client = socket()
  await setupWSConnection(client, { url: '/script-6' })
  const doc = docs.get('v2-script-6')
  client.emit('close')
  await doc.flush
  assert.equal(docs.get('v2-script-6'), doc)
  t.mock.timers.tick(60000)
  await doc.flush
  assert.equal(attempts, 2)
  assert.equal(doc.isDestroyed, true)
  assert.equal(docs.has('v2-script-6'), false)
})

test('collaboration grants are scoped to the script and expire in both versions', () => {
  const { canJoin } = require('./access.cjs')
  const { createHmac, randomBytes } = require('node:crypto')
  const secret = randomBytes(32)
  const expires = 1900000000
  const signature = createHmac('sha256', secret).update('script-10:' + expires).digest('hex')
  const ticket = expires + '.' + signature
  for (const protocol of ['storyline-v1', 'storyline-v2']) {
    const headers = { 'sec-websocket-protocol': protocol + ', ' + ticket }
    assert.equal(canJoin({ url: '/script-10', headers }, secret, expires - 1), true)
    assert.equal(canJoin({ url: '/script-10', headers }, secret, expires), false)
    assert.equal(canJoin({ url: '/script-11', headers }, secret, expires - 1), false)
    assert.equal(canJoin({ url: '/v2-script-10', headers }, secret, expires - 1), false)
  }
  for (const value of ['storyline-v3, ' + ticket, 'storyline-v2, ' + ticket + ', extra', ticket]) {
    const headers = { 'sec-websocket-protocol': value }
    assert.equal(canJoin({ url: '/script-10', headers }, secret, expires - 1), false)
  }
  assert.equal(canJoin({ url: '/script-10', headers: {} }, secret, expires - 1), false)
})

test('flow and board tickets require v2 and sign both the room type and ID', () => {
  const { canJoin } = require('./access.cjs')
  const { createHmac, randomBytes } = require('node:crypto')
  const secret = randomBytes(32)
  const expires = 1900000000
  for (const room of ['script-10', 'flow-10', 'board-10']) {
    const signature = createHmac('sha256', secret).update(room + ':' + expires).digest('hex')
    const ticket = expires + '.' + signature
    const headers = { 'sec-websocket-protocol': 'storyline-v2, ' + ticket }
    for (const target of ['script-10', 'flow-10', 'board-10', 'flow-11', 'board-11']) {
      assert.equal(canJoin({ url: '/' + target, headers }, secret, expires - 1), target === room)
    }
    assert.equal(canJoin({ url: '/' + room, headers }, secret, expires), false)
    headers['sec-websocket-protocol'] = 'storyline-v1, ' + ticket
    assert.equal(canJoin({ url: '/' + room, headers }, secret, expires - 1), room === 'script-10')
  }
})

function sendFrame (conn, type, write) {
  const encoder = encoding.createEncoder()
  encoding.writeVarUint(encoder, type)
  write(encoder)
  conn.emit('message', encoding.toUint8Array(encoder))
}

for (const kind of ['flow', 'board']) {
  test(kind + ' syncs presence only and leaves no stored document', async t => {
    t.mock.timers.enable({ apis: ['setTimeout'] })
    const storage = []
    usePersistence(t, {
      async bindState (name) { storage.push('load ' + name) },
      async writeState (name) { storage.push('save ' + name) }
    })
    const room = { url: '/' + kind + '-7' }
    const sender = socket()
    const peer = socket()
    const script = socket()
    const other = socket()
    await setupWSConnection(sender, room)
    await setupWSConnection(peer, room)
    await setupWSConnection(script, { url: '/script-7' })
    await setupWSConnection(other, { url: kind === 'board' ? '/flow-7' : '/board-7' })
    const scriptMessages = script.messages.length
    const doc = docs.get('v2-' + kind + '-7')
    const local = new Y.Doc()
    const remote = new Y.Doc()
    t.after(() => { local.destroy(); remote.destroy() })
    local.getText('content').insert(0, 'Must remain local')
    sendFrame(sender, 0, encoder => sync.writeSyncStep2(encoder, local))
    sendFrame(sender, 0, encoder => sync.writeUpdate(encoder, Y.encodeStateAsUpdate(local)))
    assert.equal(sender.messages.length, 0)
    assert.equal(peer.messages.length, 0)
    assert.deepEqual(Y.encodeStateAsUpdate(doc), Y.encodeStateAsUpdate(remote))

    sendFrame(peer, 0, encoder => sync.writeSyncStep1(encoder, remote))
    const handshake = decoding.createDecoder(peer.messages.pop())
    assert.equal(decoding.readVarUint(handshake), 0)
    assert.equal(decoding.readVarUint(handshake), sync.messageYjsSyncStep2)
    assert.deepEqual(decoding.readVarUint8Array(handshake), Y.encodeStateAsUpdate(remote))

    const source = new awareness.Awareness(local)
    const target = new awareness.Awareness(remote)
    const receive = () => {
      assert.equal(peer.messages.length, 1)
      const decoder = decoding.createDecoder(peer.messages.pop())
      assert.equal(decoding.readVarUint(decoder), 1)
      awareness.applyAwarenessUpdate(target, decoding.readVarUint8Array(decoder), peer)
      return target.getStates().get(local.clientID)
    }
    const state = { user: { name: 'Alice' }, revision: 'r2' }
    // Reconnect the same client ID before the room expires, then leave again.
    for (const client of [sender, socket()]) {
      if (client !== sender) await setupWSConnection(client, room)
      source.setLocalState(state)
      const update = awareness.encodeAwarenessUpdate(source, [local.clientID])
      sendFrame(client, 1, encoder => encoding.writeVarUint8Array(encoder, update))
      assert.deepEqual(receive(), state)
      client.emit('close')
      assert.equal(receive(), undefined)
    }
    assert.equal(script.messages.length, scriptMessages)
    assert.equal(other.messages.length, 0)
    peer.emit('close')
    other.emit('close')
    t.mock.timers.tick(60000)
    assert.equal(doc.isDestroyed, true)
    assert.deepEqual([...docs.keys()], ['v2-script-7'])
    assert.deepEqual(storage, ['load v2-script-7'])
  })
}
