import Vue from 'vue'
import {
  STORAGE_KEY_MESSAGE_LIST,
  STORAGE_KEY_DRAFTS,
  STORAGE_KEY_DARK_MODE,
  STORAGE_KEY_ALBUM
} from './store'

function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch (e) {
    console.error('Failed to save to localStorage:', e)
  }
}

function formatTime(date) {
  const now = new Date()
  const msgDate = new Date(date)
  const isToday = now.toDateString() === msgDate.toDateString()
  const isYesterday = new Date(now - 86400000).toDateString() === msgDate.toDateString()

  const hours = msgDate.getHours().toString().padStart(2, '0')
  const minutes = msgDate.getMinutes().toString().padStart(2, '0')

  if (isToday) {
    return `${hours}:${minutes}`
  } else if (isYesterday) {
    return `昨天 ${hours}:${minutes}`
  } else {
    const month = (msgDate.getMonth() + 1).toString().padStart(2, '0')
    const day = msgDate.getDate().toString().padStart(2, '0')
    return `${month}/${day} ${hours}:${minutes}`
  }
}

const mutations = {
  showDialog: (state) => {
    if (!state.dialog) {
      let message = state.messageList.find(x => x._id === state.activeId)
      if (!message) {
        let oldMessage = state.messageListFB.find(x => x._id === state.activeId)
        if (oldMessage) {
          state.messageList.push({ ...oldMessage })
        }
      }
    }
    state.dialog = !state.dialog
  },
  showSidebar: (state, { flag } = {}) => {
    state.sidebar.open = !state.sidebar.open
    state.sidebar.docked = !flag
  },
  showPersonindex: (state) => {
    state.personindex = !state.personindex
  },
  showSearch: (state) => {
    state.search = !state.search
  },
  getData: (state, data) => {
    state.data = data
    state.isAjax = true
  },
  changTitle: (state, { title }) => {
    state.headerTitle = title
  },
  getActiveId: (state, { activeId }) => {
    state.activeId = activeId
  },
  changeList: (state, obj) => {
    const timestamp = Date.now()
    const time = formatTime(timestamp)

    if (obj.self) {
      state.messageList.forEach((item) => {
        if (item._id === obj._id) {
          item.list.push({ _id: 0, message: obj.message, time, timestamp })
        }
      })
    } else {
      state.messageList.forEach((item) => {
        if (item._id === obj._id) {
          item.list.push({ _id: obj._id, message: obj.message, time, timestamp })
          if (state.activeId !== obj._id) {
            item.unreadCount += 1
          }
        }
      })
    }
    saveToStorage(STORAGE_KEY_MESSAGE_LIST, state.messageList)
  },
  markAsRead: (state, { _id }) => {
    state.messageList.forEach((item) => {
      if (item._id === _id) {
        item.unreadCount = 0
      }
    })
    saveToStorage(STORAGE_KEY_MESSAGE_LIST, state.messageList)
  },
  removeMessage(state, { _id }) {
    const index = state.messageList.findIndex(item => item._id === _id)
    if (index !== -1) {
      state.messageList.splice(index, 1)
    }
    saveToStorage(STORAGE_KEY_MESSAGE_LIST, state.messageList)
  },
  saveDraft(state, { _id, content }) {
    if (content && content.trim()) {
      Vue.set(state.drafts, _id, content.trim())
    } else {
      Vue.delete(state.drafts, _id)
    }
    saveToStorage(STORAGE_KEY_DRAFTS, state.drafts)
  },
  toggleDarkMode(state) {
    state.darkMode = !state.darkMode
    saveToStorage(STORAGE_KEY_DARK_MODE, state.darkMode)
    document.documentElement.classList.toggle('dark-mode', state.darkMode)
  },
  initDarkMode(state) {
    document.documentElement.classList.toggle('dark-mode', state.darkMode)
  },
  addAlbumPhoto(state, photo) {
    state.album.unshift({
      id: Date.now(),
      dataUrl: photo.dataUrl,
      timestamp: Date.now(),
      name: photo.name || `photo_${Date.now()}`
    })
    saveToStorage(STORAGE_KEY_ALBUM, state.album)
  },
  removeAlbumPhoto(state, { id }) {
    const index = state.album.findIndex(photo => photo.id === id)
    if (index !== -1) {
      state.album.splice(index, 1)
    }
    saveToStorage(STORAGE_KEY_ALBUM, state.album)
  }
}

export default mutations
