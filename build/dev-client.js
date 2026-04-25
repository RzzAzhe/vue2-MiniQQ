/* eslint-disable */
require('eventsource-polyfill')

var hotClient = null
var retryCount = 0
var maxRetries = 5

function connectHotClient() {
  try {
    hotClient = require('webpack-hot-middleware/client?noInfo=true&reload=true&timeout=20000')
    
    hotClient.subscribe(function (event) {
      if (event.action === 'reload') {
        window.location.reload()
      }
    })
  } catch (e) {
    console.warn('Hot module replacement connection failed:', e)
  }
}

connectHotClient()
