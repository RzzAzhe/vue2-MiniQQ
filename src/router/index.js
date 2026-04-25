import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

import message from '../components/message/message.vue'
import friends from '../components/friends/friends.vue'
import discover from '../components/discover/discover.vue'
import album from '../components/album/album.vue'

let routes = [
  { path: '/', redirect: '/message' },
  { path: '/message', name: 'message', component: message },
  { path: '/friends', name: 'friends', component: friends },
  { path: '/discover', name: 'discover', component: discover },
  { path: '/album', name: 'album', component: album }
]

export default new Router({
  routes
})
