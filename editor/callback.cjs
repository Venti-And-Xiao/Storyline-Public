const http = require('http')
const https = require('https')
const number = require('lib0/number')

const CALLBACK_URL = process.env.CALLBACK_URL ? new URL(process.env.CALLBACK_URL) : null
if (CALLBACK_URL && !['https:', 'http:'].includes(CALLBACK_URL.protocol)) {
  throw new Error('CALLBACK_URL must use HTTP or HTTPS')
}
const CALLBACK_TIMEOUT = number.parseInt(process.env.CALLBACK_TIMEOUT || '5000')
const CALLBACK_OBJECTS = process.env.CALLBACK_OBJECTS ? JSON.parse(process.env.CALLBACK_OBJECTS) : {}
const contentGetters = {
  Array: (doc, name) => doc.getArray(name),
  Map: (doc, name) => doc.getMap(name),
  Text: (doc, name) => doc.getText(name),
  XmlFragment: (doc, name) => doc.getXmlFragment(name),
  XmlElement: (doc, name) => doc.getXmlElement(name)
}
for (const type of Object.values(CALLBACK_OBJECTS)) {
  if (!Object.hasOwn(contentGetters, type)) {
    throw new Error(`Unsupported CALLBACK_OBJECTS type: ${type}`)
  }
}

exports.isCallbackSet = !!CALLBACK_URL

/**
 * @param {Uint8Array} update
 * @param {any} origin
 * @param {import('./utils.cjs').WSSharedDoc} doc
 */
exports.callbackHandler = (update, origin, doc) => {
  const room = doc.name
  const dataToSend = {
    room,
    data: {}
  }
  for (const [name, type] of Object.entries(CALLBACK_OBJECTS)) {
    dataToSend.data[name] = {
      type,
      content: contentGetters[type](doc, name).toJSON()
    }
  }
  CALLBACK_URL && callbackRequest(CALLBACK_URL, CALLBACK_TIMEOUT, dataToSend)
}

/**
 * @param {URL} url
 * @param {number} timeout
 * @param {Object} data
 */
const callbackRequest = (url, timeout, data) => {
  data = JSON.stringify(data)
  const options = {
    timeout,
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(data)
    }
  }
  const transport = url.protocol === 'https:' ? https : http
  const req = transport.request(url, options, response => response.resume())
  req.on('timeout', () => {
    req.destroy(new Error('Callback request timed out.'))
  })
  req.on('error', (e) => {
    console.error('Callback request error.', e)
  })
  req.end(data)
}
