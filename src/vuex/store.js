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
const STORAGE_KEY_GROUPS = 'vue2-miniqq-groups'
const STORAGE_KEY_AVAILABLE_FRIENDS = 'vue2-miniqq-availableFriends'
const STORAGE_KEY_MOMENTS = 'vue2-miniqq-moments'
const STORAGE_KEY_USERS = 'vue2-miniqq-users'
const STORAGE_KEY_CURRENT_USER = 'vue2-miniqq-currentUser'
const STORAGE_KEY_GLOBAL_MESSAGE_LIST = 'vue2-miniqq-globalMessageList'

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

function deduplicateById(list) {
  if (!list || !Array.isArray(list)) {
    return list
  }
  const seen = new Set()
  return list.filter(item => {
    if (item && item._id !== undefined) {
      if (seen.has(item._id)) {
        return false
      }
      seen.add(item._id)
    }
    return true
  })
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

const defaultAvailableFriends = [
  {
    _id: 101,
    avatar: '/static/images/lazy.jpg',
    name: '新朋友',
    gender: '男',
    email: 'newfriend@qq.com',
    phone: '13800138000',
    address: '北京市',
    explain: '新朋友测试用户',
    about: '这是一个用于测试添加新朋友功能的固定数据。'
  }
]

const defaultMoments = [
  {
    id: 1,
    avatar: '/static/images/avatar1.jpg',
    name: '李明',
    content: '今天天气真好，适合出去走走！生活不止眼前的苟且，还有诗和远方。',
    images: [],
    time: '10:30',
    likes: ['王芳', '陈静'],
    comments: [
      { name: '王芳', content: '确实是个好天气！', time: '10:35' },
      { name: '陈静', content: '周末一起去公园吧', time: '10:40' }
    ]
  },
  {
    id: 2,
    avatar: '/static/images/avatar2.jpg',
    name: '王芳',
    content: '新做的蛋糕，味道还不错哦～',
    images: ['/static/images/avatar.jpg'],
    time: '昨天 18:20',
    likes: ['李明'],
    comments: [
      { name: '李明', content: '看起来很好吃！下次教我', time: '昨天 19:00' }
    ]
  },
  {
    id: 3,
    avatar: '/static/images/avatar3.jpg',
    name: '陈静',
    content: '读完了这本书，收获很大。推荐给大家！《深入理解计算机系统》真的是经典之作，值得反复研读。',
    images: [],
    time: '04/20 09:15',
    likes: [],
    comments: []
  },
  {
    id: 4,
    avatar: '/static/images/avatar.jpg',
    name: '张小凡',
    content: '分享一下今天的美景～',
    images: ['/static/images/avatar1.jpg', '/static/images/avatar2.jpg', '/static/images/avatar3.jpg'],
    time: '04/19 15:30',
    likes: ['李明', '王芳', '陈静'],
    comments: [
      { name: '李明', content: '太美了！这是哪里？', time: '04/19 16:00' },
      { name: '王芳', content: '下次带我一起去', time: '04/19 16:30' }
    ]
  }
]

const defaultUsers = [
  {
    _id: 0,
    account: '1',
    password: '1',
    avatar: '/static/images/avatar.jpg',
    birthday: '1996/4/20',
    name: '张小凡',
    gender: '女',
    email: 'zhangxiaofan@qq.com',
    phone: '13645678090',
    address: '北京市朝阳区',
    explain: '生活不止眼前的苟且，还有诗和远方。',
    about: '热爱生活，热爱编程。喜欢旅行、阅读和音乐。相信每一天都是新的开始，保持积极乐观的心态面对生活中的挑战。',
    friendIds: [1, 2, 3]
  },
  {
    _id: 1,
    account: '2',
    password: '2',
    avatar: '/static/images/avatar1.jpg',
    birthday: '1995/3/11',
    name: '李明',
    gender: '男',
    email: 'liming@qq.com',
    phone: '17841231345',
    address: '上海市浦东新区',
    explain: '努力工作，快乐生活。',
    about: '一名前端开发者，热爱技术，喜欢分享。工作之余喜欢运动和看电影。相信技术能够改变世界，期待与志同道合的朋友一起成长。',
    friendIds: [0, 2, 3]
  },
  {
    _id: 2,
    account: '3',
    password: '3',
    avatar: '/static/images/avatar2.jpg',
    birthday: '1997/6/21',
    name: '王芳',
    gender: '女',
    email: 'wangfang@qq.com',
    phone: '13552343267',
    address: '广州市天河区',
    explain: '每一天都是新的开始。',
    about: '产品经理，关注用户体验和产品设计。喜欢旅行和美食，认为生活需要仪式感。希望能够做出让用户真正喜欢的产品。',
    friendIds: [0, 1, 3]
  },
  {
    _id: 3,
    account: '4',
    password: '4',
    avatar: '/static/images/avatar3.jpg',
    birthday: '1999/3/3',
    name: '陈静',
    gender: '女',
    email: 'chenjing@qq.com',
    phone: '15812342198',
    address: '深圳市南山区',
    explain: '保持好奇心，不断学习。',
    about: 'UI设计师，追求完美的视觉效果。喜欢摄影和绘画，热爱一切美好的事物。相信设计的力量能够让生活更美好。',
    friendIds: [0, 1, 2]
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
  createGroup: false,
  addFriend: false,
  showGroups: false,
  headerTitle: '消息',
  data: { self: {}, friends: [] },
  groups: loadFromStorage(STORAGE_KEY_GROUPS, []),
  availableFriends: loadFromStorage(STORAGE_KEY_AVAILABLE_FRIENDS, defaultAvailableFriends),
  isAjax: false,
  activeId: 0,
  activeGroupId: 0,
  messageList: deduplicateById(loadFromStorage(STORAGE_KEY_MESSAGE_LIST, defaultMessageList)),
  messageListFB: deduplicateById(loadFromStorage(STORAGE_KEY_MESSAGE_LIST_FB, defaultMessageList)),
  groupMessageList: deduplicateById(loadFromStorage('vue2-miniqq-groupMessageList', [])),
  drafts: loadFromStorage(STORAGE_KEY_DRAFTS, {}),
  darkMode: loadFromStorage(STORAGE_KEY_DARK_MODE, false),
  album: loadFromStorage(STORAGE_KEY_ALBUM, []),
  moments: loadFromStorage(STORAGE_KEY_MOMENTS, defaultMoments),
  isLoggedIn: !!loadFromStorage(STORAGE_KEY_CURRENT_USER, null),
  currentUser: loadFromStorage(STORAGE_KEY_CURRENT_USER, null),
  users: loadFromStorage(STORAGE_KEY_USERS, defaultUsers),
  globalMessageList: loadFromStorage(STORAGE_KEY_GLOBAL_MESSAGE_LIST, {})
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
  STORAGE_KEY_ALBUM,
  STORAGE_KEY_GROUPS,
  STORAGE_KEY_AVAILABLE_FRIENDS,
  STORAGE_KEY_MOMENTS,
  STORAGE_KEY_USERS,
  STORAGE_KEY_CURRENT_USER,
  STORAGE_KEY_GLOBAL_MESSAGE_LIST
}
