import Vue from 'vue'
import Vuex from 'vuex'
import mutations from './mutations'
import getters from './getters'
import actions from './actions'

Vue.use(Vuex)

const STORAGE_KEY_MESSAGE_LIST = 'vue2-miniqq-messageList'
const STORAGE_KEY_MESSAGE_LIST_FB = 'vue2-miniqq-messageListFB'
const STORAGE_KEY_DRAFTS = 'vue2-miniqq-drafts'
const STORAGE_KEY_DARK_MODE = 'vue2-miniqq-darkMode'
const STORAGE_KEY_ALBUM = 'vue2-miniqq-album'

function loadFromStorage(key, defaultValue) {
  try {
    const stored = localStorage.getItem(key)
    if (stored) {
      return JSON.parse(stored)
    }
  } catch (e) {
    console.error('Failed to load from localStorage:', e)
  }
  return defaultValue
}

const defaultMessageList = [
  {
    _id: 1,
    list: [{ _id: 1, message: '你可以和我聊天', time: '4:28', timestamp: Date.now() - 86400000 }],
    unreadCount: 1
  }, {
    _id: 2,
    list: [{ _id: 2, message: '我会讲笑话哦', time: '9:50', timestamp: Date.now() - 172800000 }],
    unreadCount: 1
  }, {
    _id: 3,
    list: [{ _id: 3, message: '请问你要来点兔子吗', time: '3:12', timestamp: Date.now() - 259200000 }],
    unreadCount: 1
  }
]

let state = {
  dialog: false,
  sidebar: {
    open: false,
    docked: true
  },
  personindex: false,
  search: false,
  headerTitle: '消息',
  data: { self: {}, friends: [] },
  isAjax: false,
  activeId: 0,
  messageList: loadFromStorage(STORAGE_KEY_MESSAGE_LIST, defaultMessageList),
  messageListFB: loadFromStorage(STORAGE_KEY_MESSAGE_LIST_FB, defaultMessageList),
  drafts: loadFromStorage(STORAGE_KEY_DRAFTS, {}),
  darkMode: loadFromStorage(STORAGE_KEY_DARK_MODE, false),
  album: loadFromStorage(STORAGE_KEY_ALBUM, [])
}

export default new Vuex.Store({
  state,
  mutations,
  actions,
  getters
})

export {
  STORAGE_KEY_MESSAGE_LIST,
  STORAGE_KEY_MESSAGE_LIST_FB,
  STORAGE_KEY_DRAFTS,
  STORAGE_KEY_DARK_MODE,
  STORAGE_KEY_ALBUM
}
