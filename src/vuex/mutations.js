import Vue from 'vue'
import {
  STORAGE_KEY_MESSAGE_LIST,
  STORAGE_KEY_DRAFTS,
  STORAGE_KEY_DARK_MODE,
  STORAGE_KEY_ALBUM,
  STORAGE_KEY_GROUPS,
  STORAGE_KEY_AVAILABLE_FRIENDS,
  STORAGE_KEY_MOMENTS,
  STORAGE_KEY_USERS,
  STORAGE_KEY_CURRENT_USER,
  STORAGE_KEY_GLOBAL_MESSAGE_LIST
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
    const wasOpen = state.sidebar.open
    state.sidebar.open = !state.sidebar.open
    if (flag !== undefined) {
      state.sidebar.docked = !flag
    } else if (wasOpen && !state.sidebar.open) {
      state.sidebar.docked = true
    }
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
      if (state.currentUser) {
        if (!state.currentUser.friendIds) {
          state.currentUser.friendIds = []
        }
        if (!state.currentUser.friendIds.includes(friendId)) {
          state.currentUser.friendIds.push(friendId)
        }
        const currentUserInList = state.users.find(u => u._id === state.currentUser._id)
        if (currentUserInList) {
          if (!currentUserInList.friendIds) {
            currentUserInList.friendIds = []
          }
          if (!currentUserInList.friendIds.includes(friendId)) {
            currentUserInList.friendIds.push(friendId)
          }
        }
        const friendInList = state.users.find(u => u._id === friendId)
        if (friendInList) {
          if (!friendInList.friendIds) {
            friendInList.friendIds = []
          }
          if (!friendInList.friendIds.includes(state.currentUser._id)) {
            friendInList.friendIds.push(state.currentUser._id)
          }
        }
        saveToStorage(STORAGE_KEY_USERS, state.users)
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
  },
  login(state, { account, password }) {
    const user = state.users.find(u => u.account === account && u.password === password)
    if (user) {
      state.isLoggedIn = true
      state.currentUser = { ...user }
      saveToStorage(STORAGE_KEY_CURRENT_USER, state.currentUser)
      const friends = state.users.filter(u => user.friendIds.includes(u._id))
      state.data = {
        self: { ...user },
        friends: friends.map(f => ({ ...f }))
      }
      state.isAjax = true
    } else {
      throw new Error('账号或密码错误')
    }
  },
  logout(state) {
    state.isLoggedIn = false
    state.currentUser = null
    state.data = { self: {}, friends: [] }
    state.isAjax = false
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER)
  },
  register(state, { account, password, name, avatar }) {
    const exists = state.users.some(u => u.account === account)
    if (exists) {
      throw new Error('账号已存在')
    }
    const newUserId = Date.now()
    const newUser = {
      _id: newUserId,
      account,
      password,
      avatar: avatar || '/static/images/lazy.jpg',
      name: name || account,
      gender: '男',
      email: `${account}@qq.com`,
      phone: '',
      address: '',
      explain: '这个人很懒，什么都没写',
      about: '这个人很神秘，什么都没留下',
      birthday: '',
      friendIds: []
    }
    state.users.push({ ...newUser })
    saveToStorage(STORAGE_KEY_USERS, state.users)
    state.availableFriends.push({
      _id: newUser._id,
      avatar: newUser.avatar,
      name: newUser.name,
      gender: newUser.gender,
      email: newUser.email,
      phone: newUser.phone,
      address: newUser.address,
      explain: newUser.explain,
      about: newUser.about,
      account: newUser.account
    })
    saveToStorage(STORAGE_KEY_AVAILABLE_FRIENDS, state.availableFriends)
  },
  initUserSession(state) {
    if (state.currentUser) {
      const friends = state.users.filter(u => state.currentUser.friendIds.includes(u._id))
      state.data = {
        self: { ...state.currentUser },
        friends: friends.map(f => ({ ...f }))
      }
      state.isAjax = true
    }
  },
  sendGlobalMessage(state, { senderId, receiverId, message }) {
    const timestamp = Date.now()
    const time = formatTime(timestamp)
    const chatKey = [senderId, receiverId].sort().join('_')
    if (!state.globalMessageList[chatKey]) {
      Vue.set(state.globalMessageList, chatKey, [])
    }
    const chatMessages = state.globalMessageList[chatKey]
    const newMessage = {
      _id: senderId,
      message,
      time,
      timestamp,
      senderId,
      receiverId
    }
    chatMessages.push(newMessage)
    saveToStorage(STORAGE_KEY_GLOBAL_MESSAGE_LIST, state.globalMessageList)
    if (state.currentUser && state.currentUser._id === senderId) {
      const existingMsg = state.messageList.find(m => m._id === receiverId)
      if (existingMsg) {
        existingMsg.list.push({ _id: 0, message, time, timestamp })
      } else {
        state.messageList.push({
          _id: receiverId,
          list: [{ _id: 0, message, time, timestamp }],
          unreadCount: 0
        })
      }
      saveToStorage(STORAGE_KEY_MESSAGE_LIST, state.messageList)
    }
    if (state.currentUser && state.currentUser._id === receiverId) {
      const existingMsg = state.messageList.find(m => m._id === senderId)
      if (existingMsg) {
        existingMsg.list.push({ _id: senderId, message, time, timestamp })
        if (state.activeId !== senderId) {
          existingMsg.unreadCount += 1
        }
      } else {
        state.messageList.push({
          _id: senderId,
          list: [{ _id: senderId, message, time, timestamp }],
          unreadCount: state.activeId !== senderId ? 1 : 0
        })
      }
      saveToStorage(STORAGE_KEY_MESSAGE_LIST, state.messageList)
    }
  },
  loadGlobalMessages(state, { userId, friendId }) {
    const chatKey = [userId, friendId].sort().join('_')
    const globalMessages = state.globalMessageList[chatKey] || []
    const existingMsg = state.messageList.find(m => m._id === friendId)
    if (existingMsg) {
      existingMsg.list = globalMessages
        .filter(m => (m.senderId === userId && m.receiverId === friendId) || (m.senderId === friendId && m.receiverId === userId))
        .map(m => ({
          _id: m.senderId === userId ? 0 : m.senderId,
          message: m.message,
          time: m.time,
          timestamp: m.timestamp
        }))
    } else {
      const userMessages = globalMessages
        .filter(m => (m.senderId === userId && m.receiverId === friendId) || (m.senderId === friendId && m.receiverId === userId))
        .map(m => ({
          _id: m.senderId === userId ? 0 : m.senderId,
          message: m.message,
          time: m.time,
          timestamp: m.timestamp
        }))
      if (userMessages.length > 0) {
        state.messageList.push({
          _id: friendId,
          list: userMessages,
          unreadCount: 0
        })
      }
    }
    saveToStorage(STORAGE_KEY_MESSAGE_LIST, state.messageList)
  }
}

export default mutations
