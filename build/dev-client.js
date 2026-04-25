/* eslint-disable */
require('eventsource-polyfill')

var hotClient = null
var isConnected = false
var maxRetryCount = 3
var retryCount = 0

function connectHotClient() {
  try {
    hotClient = require('webpack-hot-middleware/client?noInfo=true&reload=true&timeout=10000&overlay=false')
    
    hotClient.subscribe(function (event) {
      if (event.action === 'reload') {
        window.location.reload()
      }
    })
    
    hotClient.subscribe(function (event) {
      if (event.action === 'connected') {
        isConnected = true
        console.log('[HMR] Connected')
      }
    })
    
    isConnected = true
  } catch (e) {
    console.warn('[HMR] Connection failed:', e.message)
    handleConnectionError()
  }
}

function handleConnectionError() {
  retryCount++
  if (retryCount >= maxRetryCount) {
    console.log('[HMR] Max retries reached, disabling hot module replacement')
    return
  }
  console.log('[HMR] Retrying connection... (' + retryCount + '/' + maxRetryCount + ')')
  setTimeout(connectHotClient, 3000 * retryCount)
}

if (typeof window !== 'undefined') {
  var originalOnError = window.onerror
  window.onerror = function (message, source, lineno, colno, error) {
    if (message && (message.indexOf('__webpack_hmr') !== -1 || message.indexOf('ERR_ABORTED') !== -1)) {
      console.log('[HMR] Suppressed connection error')
      return true
    }
    if (originalOnError) {
      return originalOnError.apply(this, arguments)
    }
    return false
  }
}

connectHotClient()
