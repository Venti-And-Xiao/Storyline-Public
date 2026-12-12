const Y = require('yjs')
const syncProtocol = require('y-protocols/sync')
const awarenessProtocol = require('y-protocols/awareness')

const encoding = require('lib0/encoding')
const decoding = require('lib0/decoding')
const map = require('lib0/map')

const debounce = require('lodash.debounce')

const callbackHandler = require('./callback.cjs').callbackHandler
const isCallbackSet = require('./callback.cjs').isCallbackSet

const CALLBACK_DEBOUNCE_WAIT = parseInt(process.env.CALLBACK_DEBOUNCE_WAIT || '2000')
const CALLBACK_DEBOUNCE_MAXWAIT = parseInt(process.env.CALLBACK_DEBOUNCE_MAXWAIT || '10000')

const wsReadyStateConnecting = 0
const wsReadyStateOpen = 1
const idleTimeout = 60000

// disable gc when using snapshots!
const gcEnabled = process.env.GC !== 'false' && process.env.GC !== '0'
const persistenceDir = process.env.YPERSISTENCE
/**
 * @type {{bindState: function(string,WSSharedDoc):(void|Promise<void>), writeState:function(string,WSSharedDoc):Promise<any>, provider: any}|null}
 */
let persistence = null
if (typeof persistenceDir === 'string') {
  console.info('Persisting documents to "' + persistenceDir + '"')
  // @ts-ignore
  const LeveldbPersistence = require('y-leveldb').LeveldbPersistence
  const ldb = new LeveldbPersistence(persistenceDir)
  persistence = {
    provider: ldb,
    bindState: async (docName, ydoc) => {
      const persistedYdoc = await ldb.getYDoc(docName)
      if (!persistedYdoc) throw new Error('Failed to load document from LevelDB')
      try {
        if (ydoc.store.clients.size > 0) {
          const clock = await ldb.storeUpdate(docName, Y.encodeStateAsUpdate(ydoc))
          if (clock == null) ydoc.needsCheckpoint = true
        }
        Y.applyUpdate(ydoc, Y.encodeStateAsUpdate(persistedYdoc))
      } finally {
        persistedYdoc.destroy()
      }
      // y-leveldb serializes writes. Await the last one before releasing the
      // room and checkpoint the full document if any incremental write failed.
      ydoc.on('update', update => {
        ydoc.lastWrite = ldb.storeUpdate(docName, update).then(clock => {
          if (clock == null) ydoc.needsCheckpoint = true
        }, () => { ydoc.needsCheckpoint = true })
      })
    },
    writeState: async (docName, ydoc) => {
      await ydoc.lastWrite
      if (ydoc.needsCheckpoint) {
        const clock = await ldb.storeUpdate(docName, Y.encodeStateAsUpdate(ydoc))
        if (clock == null) throw new Error('Failed to checkpoint document in LevelDB')
        ydoc.needsCheckpoint = false
      }
    }
  }
}

/**
 * @param {{bindState: function(string,WSSharedDoc):(void|Promise<void>),
 * writeState:function(string,WSSharedDoc):Promise<any>,provider:any}|null} persistence_
 */
exports.setPersistence = persistence_ => {
  persistence = persistence_
}

/**
 * @return {null|{bindState: function(string,WSSharedDoc):(void|Promise<void>),
  * writeState:function(string,WSSharedDoc):Promise<any>}|null} used persistence layer
  */
exports.getPersistence = () => persistence

/**
 * @type {Map<string,WSSharedDoc>}
 */
const docs = new Map()
// exporting docs so that others can use it
exports.docs = docs

const messageSync = 0
const messageAwareness = 1
// const messageAuth = 2

/**
 * @param {Uint8Array} update
 * @param {any} _origin
 * @param {WSSharedDoc} doc
 * @param {any} _tr
 */
const updateHandler = (update, _origin, doc, _tr) => {
  const encoder = encoding.createEncoder()
  encoding.writeVarUint(encoder, messageSync)
  syncProtocol.writeUpdate(encoder, update)
  const message = encoding.toUint8Array(encoder)
  doc.conns.forEach((_, conn) => send(doc, conn, message))
}

/**
 * @type {(ydoc: Y.Doc) => Promise<void>}
 */
let contentInitializor = _ydoc => Promise.resolve()

/**
 * This function is called once every time a Yjs document is created. You can
 * use it to pull data from an external source or initialize content.
 *
 * @param {(ydoc: Y.Doc) => Promise<void>} f
 */
exports.setContentInitializor = (f) => {
  contentInitializor = f
}

class WSSharedDoc extends Y.Doc {
  /**
   * @param {string} name
   */
  constructor (name) {
    super({ gc: gcEnabled })
    this.name = name
    // Flow diagrams and storyboards live in SQL. Their rooms only exchange
    // presence and revision hints, with no document hooks or LevelDB access.
    this.awarenessOnly = name.startsWith('v2-flow-') || name.startsWith('v2-board-')
    this.storage = this.awarenessOnly ? null : persistence
    this.generation = 0
    this.flush = Promise.resolve()
    this.idleTimer = null
    /**
     * Maps from conn to set of controlled user ids. Delete all user ids from awareness when this conn is closed
     * @type {Map<Object, Set<number>>}
     */
    this.conns = new Map()
    /**
     * @type {awarenessProtocol.Awareness}
     */
    this.awareness = new awarenessProtocol.Awareness(this)
    this.awareness.setLocalState(null)
    /**
     * @param {{ added: Array<number>, updated: Array<number>, removed: Array<number> }} changes
     * @param {Object | null} conn Origin is the connection that made the change
     */
    const awarenessChangeHandler = ({ added, updated, removed }, conn) => {
      const changedClients = added.concat(updated, removed)
      if (conn !== null) {
        const connControlledIDs = /** @type {Set<number>} */ (this.conns.get(conn))
        if (connControlledIDs !== undefined) {
          // Yjs retains the clock after disconnect, so a returning presence
          // appears in "updated". Track it on the new socket for cleanup.
          const active = this.awarenessOnly ? added.concat(updated) : added
          active.forEach(clientID => { connControlledIDs.add(clientID) })
          removed.forEach(clientID => { connControlledIDs.delete(clientID) })
        }
      }
      // broadcast awareness update
      const encoder = encoding.createEncoder()
      encoding.writeVarUint(encoder, messageAwareness)
      encoding.writeVarUint8Array(encoder, awarenessProtocol.encodeAwarenessUpdate(this.awareness, changedClients))
      const buff = encoding.toUint8Array(encoder)
      this.conns.forEach((_, c) => {
        send(this, c, buff)
      })
    }
    this.awareness.on('update', awarenessChangeHandler)
    if (this.awarenessOnly) {
      this.whenInitialized = Promise.resolve()
      return
    }
    this.on('update', /** @type {any} */ (updateHandler))
    if (isCallbackSet) {
      const notify = debounce(callbackHandler, CALLBACK_DEBOUNCE_WAIT, { maxWait: CALLBACK_DEBOUNCE_MAXWAIT })
      this.on('update', notify)
      this.once('destroy', () => notify.flush())
    }
    this.whenInitialized = Promise.resolve().then(() => contentInitializor(this))
  }
}

exports.WSSharedDoc = WSSharedDoc

/**
 * Gets a Y.Doc by name, whether in memory or on disk
 *
 * @param {string} docname - the name of the Y.Doc to find or create
 * @param {boolean} gc - whether to allow gc on the doc (applies only when created)
 * @return {WSSharedDoc}
 */
const getYDoc = (docname, gc = gcEnabled) => map.setIfUndefined(docs, docname, () => {
  const doc = new WSSharedDoc(docname)
  doc.gc = gc
  if (doc.storage) {
    doc.whenInitialized = doc.whenInitialized.then(() => doc.storage.bindState(docname, doc))
  }
  return doc
})

exports.getYDoc = getYDoc

/**
 * @param {any} conn
 * @param {WSSharedDoc} doc
 * @param {Uint8Array} message
 */
const messageListener = (conn, doc, message) => {
  try {
    const encoder = encoding.createEncoder()
    const decoder = decoding.createDecoder(message)
    const messageType = decoding.readVarUint(decoder)
    switch (messageType) {
      case messageSync:
        // Answer the client's initial state vector with an empty step 2 so
        // y-websocket emits "sync". Never apply uploaded documents or edits.
        if (doc.awarenessOnly && decoding.peekVarUint(decoder) !== syncProtocol.messageYjsSyncStep1) return
        encoding.writeVarUint(encoder, messageSync)
        syncProtocol.readSyncMessage(decoder, encoder, doc, conn)

        // If the `encoder` only contains the type of reply message and no
        // message, there is no need to send the message. When `encoder` only
        // contains the type of reply, its length is 1.
        if (encoding.length(encoder) > 1) {
          send(doc, conn, encoding.toUint8Array(encoder))
        }
        break
      case messageAwareness: {
        awarenessProtocol.applyAwarenessUpdate(doc.awareness, decoding.readVarUint8Array(decoder), conn)
        break
      }
    }
  } catch (err) {
    console.error(err)
    // @ts-ignore
    doc.emit('error', [err])
  }
}

// A new connection invalidates all pending evictions, including one that is
// already writing. Keep the live document discoverable until the write succeeds.
const isIdle = (doc, generation) =>
  doc.generation === generation && doc.conns.size === 0 && docs.get(doc.name) === doc

const discard = doc => {
  clearTimeout(doc.idleTimer)
  docs.delete(doc.name)
  doc.destroy()
}

const scheduleIdle = (doc, generation) => {
  doc.idleTimer = setTimeout(() => {
    if (!isIdle(doc, generation)) return
    if (doc.storage) flushIdle(doc, generation)
    else discard(doc)
  }, idleTimeout)
  doc.idleTimer.unref?.()
}

const flushIdle = (doc, generation) => {
  // A client can reconnect and leave during an earlier write. Serialize
  // writes and release only after the newest disconnected state is on disk.
  doc.flush = doc.flush.then(async () => {
    if (!isIdle(doc, generation)) return
    try {
      await doc.whenInitialized
    } catch {
      // Failed loads are handled by setupWSConnection. Never save an empty draft.
      return
    }
    if (!isIdle(doc, generation)) return
    try {
      await doc.storage.writeState(doc.name, doc)
    } catch (error) {
      console.error('Failed to persist the shared document.', error)
      if (isIdle(doc, generation)) scheduleIdle(doc, generation)
      return
    }
    if (isIdle(doc, generation)) discard(doc)
  })
}

const closeConn = (doc, conn) => {
  if (!doc.conns.has(conn)) return
  const controlledIds = doc.conns.get(conn)
  doc.conns.delete(conn)
  awarenessProtocol.removeAwarenessStates(doc.awareness, Array.from(controlledIds), null)
  if (isIdle(doc, doc.generation)) {
    if (doc.storage) flushIdle(doc, doc.generation)
    else scheduleIdle(doc, doc.generation)
  }
  conn.close()
}

/**
 * @param {WSSharedDoc} doc
 * @param {import('ws').WebSocket} conn
 * @param {Uint8Array} m
 */
const send = (doc, conn, m) => {
  if (conn.readyState !== wsReadyStateConnecting && conn.readyState !== wsReadyStateOpen) {
    closeConn(doc, conn)
    return
  }
  try {
    conn.send(m, {}, err => { err != null && closeConn(doc, conn) })
  } catch (e) {
    closeConn(doc, conn)
  }
}

const pingTimeout = 30000

/**
 * @param {import('ws').WebSocket} conn
 * @param {import('http').IncomingMessage} req
 * @param {any} opts
 */
exports.setupWSConnection = async (conn, req, { docName = (req.url || '').slice(1).split('?')[0], gc = gcEnabled } = {}) => {
  conn.binaryType = 'arraybuffer'
  // Keep the full type-ID from the signed URL in the room name. The prefix
  // isolates v2 snapshots from legacy script rooms and their LevelDB keys.
  const room = conn.protocol === 'storyline-v2' ? 'v2-' + docName : docName
  const doc = getYDoc(room, gc)
  clearTimeout(doc.idleTimer)
  doc.generation++
  doc.conns.set(conn, new Set())

  // Check if connection is still alive
  let pongReceived = true
  const close = () => {
    clearInterval(pingInterval)
    closeConn(doc, conn)
  }
  const pingInterval = setInterval(() => {
    if (!pongReceived || !doc.conns.has(conn)) return close()
    pongReceived = false
    try {
      conn.ping()
    } catch {
      close()
    }
  }, pingTimeout)
  pingInterval.unref?.()
  conn.on('error', close)
  conn.on('close', close)
  conn.on('pong', () => {
    pongReceived = true
  })
  // A sync reply before loading LevelDB can make clients seed a saved room twice.
  conn.pause()
  try {
    await doc.whenInitialized
    if (!doc.conns.has(conn)) return
    conn.on('message', message => {
      if (doc.conns.has(conn)) messageListener(conn, doc, new Uint8Array(message))
    })
  } catch (error) {
    console.error('Failed to initialize the shared document.', error)
    close()
    if (isIdle(doc, doc.generation)) discard(doc)
    return
  } finally {
    conn.resume()
  }
  if (!doc.conns.has(conn)) return
  // Only script rooms request document updates from the joining client.
  if (!doc.awarenessOnly) {
    const encoder = encoding.createEncoder()
    encoding.writeVarUint(encoder, messageSync)
    syncProtocol.writeSyncStep1(encoder, doc)
    send(doc, conn, encoding.toUint8Array(encoder))
  }
  const awarenessStates = doc.awareness.getStates()
  if (awarenessStates.size > 0) {
    const encoder = encoding.createEncoder()
    encoding.writeVarUint(encoder, messageAwareness)
    encoding.writeVarUint8Array(encoder, awarenessProtocol.encodeAwarenessUpdate(doc.awareness, Array.from(awarenessStates.keys())))
    send(doc, conn, encoding.toUint8Array(encoder))
  }
}
