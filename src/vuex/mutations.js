import Vue from 'vue'
import {
  STORAGE_KEY_MESSAGE_LIST,
  STORAGE_KEY_DRAFTS,
  STORAGE_KEY_DARK_MODE,
  STORAGE_KEY_ALBUM,
  STORAGE_KEY_GROUPS,
  STORAGE_KEY_AVAILABLE_FRIENDS,
  STORAGE_KEY_MOMENTS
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
  showCreateGroup: (state) => {
    state.createGroup = !state.createGroup
  },
  showAddFriend: (state) => {
    state.addFriend = !state.addFriend
  },
  showGroups: (state) => {
    state.showGroups = !state.showGroups
  },
  getActiveGroupId: (state, { activeGroupId }) => {
    state.activeGroupId = activeGroupId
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
  },
  createGroup(state, { groupName, memberIds }) {
    const groupId = Date.now()
    const members = state.data.friends.filter(friend => memberIds.includes(friend._id))

    const newGroup = {
      _id: groupId,
      name: groupName,
      avatar: '/static/images/lazy.jpg',
      members: members,
      createTime: new Date().toISOString(),
      isGroup: true
    }

    state.groups.push(newGroup)
    saveToStorage(STORAGE_KEY_GROUPS, state.groups)

    const groupMessage = {
      _id: groupId,
      list: [{ _id: 0, message: `群聊"${groupName}"创建成功`, time: formatTime(Date.now()), timestamp: Date.now() }],
      unreadCount: 0,
      isGroup: true
    }
    state.groupMessageList.push(groupMessage)
    saveToStorage('vue2-miniqq-groupMessageList', state.groupMessageList)
  },
  addFriend(state, { friendId }) {
    const friend = state.availableFriends.find(f => f._id === friendId)
    if (friend) {
      const index = state.availableFriends.findIndex(f => f._id === friendId)
      if (index !== -1) {
        state.availableFriends.splice(index, 1)
      }

      const isAlreadyFriend = state.data.friends.some(f => f._id === friendId)
      if (!isAlreadyFriend) {
        state.data.friends.push({ ...friend })
      }
      saveToStorage(STORAGE_KEY_AVAILABLE_FRIENDS, state.availableFriends)

      const existingMessage = state.messageList.find(m => m._id === friend._id)
      if (!existingMessage) {
        const messageItem = {
          _id: friend._id,
          list: [{ _id: friend._id, message: '你已添加了' + friend.name + '，现在可以开始聊天了', time: formatTime(Date.now()), timestamp: Date.now() }],
          unreadCount: 1
        }
        state.messageList.push(messageItem)
        saveToStorage(STORAGE_KEY_MESSAGE_LIST, state.messageList)
      }
    }
  },
  changeGroupList(state, obj) {
    const timestamp = Date.now()
    const time = formatTime(timestamp)

    if (obj.self) {
      state.groupMessageList.forEach((item) => {
        if (item._id === obj._id) {
          item.list.push({ _id: 0, message: obj.message, time, timestamp })
        }
      })
    } else {
      state.groupMessageList.forEach((item) => {
        if (item._id === obj._id) {
          item.list.push({ _id: obj._id, message: obj.message, time, timestamp })
          if (state.activeGroupId !== obj._id) {
            item.unreadCount += 1
          }
        }
      })
    }
    saveToStorage('vue2-miniqq-groupMessageList', state.groupMessageList)
  },
  markGroupAsRead(state, { _id }) {
    state.groupMessageList.forEach((item) => {
      if (item._id === _id) {
        item.unreadCount = 0
      }
    })
    saveToStorage('vue2-miniqq-groupMessageList', state.groupMessageList)
  },
  removeGroupMessage(state, { _id }) {
    const index = state.groupMessageList.findIndex(item => item._id === _id)
    if (index !== -1) {
      state.groupMessageList.splice(index, 1)
    }
    saveToStorage('vue2-miniqq-groupMessageList', state.groupMessageList)
  },
  addMomentComment(state, { momentId, comment }) {
    const moment = state.moments.find(m => m.id === momentId)
    if (moment) {
      if (!moment.comments) {
        moment.comments = []
      }
      moment.comments.push(comment)
      saveToStorage(STORAGE_KEY_MOMENTS, state.moments)
    }
  },
  addAvailableFriend(state, { friend }) {
    const exists = state.availableFriends.some(f => f._id === friend._id)
    if (!exists) {
      state.availableFriends.push({ ...friend })
      saveToStorage(STORAGE_KEY_AVAILABLE_FRIENDS, state.availableFriends)
    }
  }
}

export default mutations
