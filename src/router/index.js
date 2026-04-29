import Vue from 'vue'
import Router from 'vue-router'

Vue.use(Router)

import message from '../components/message/message.vue'
import friends from '../components/friends/friends.vue'
import discover from '../components/discover/discover.vue'
import album from '../components/album/album.vue'
import moments from '../components/moments/moments.vue'
import nearby from '../components/nearby/nearby.vue'
import login from '../components/login/login.vue'

let routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', name: 'login', component: login, meta: { requiresAuth: false } },
  { path: '/message', name: 'message', component: message, meta: { requiresAuth: true } },
  { path: '/friends', name: 'friends', component: friends, meta: { requiresAuth: true } },
  { path: '/discover', name: 'discover', component: discover, meta: { requiresAuth: true } },
  { path: '/album', name: 'album', component: album, meta: { requiresAuth: true } },
  { path: '/moments', name: 'moments', component: moments, meta: { requiresAuth: true } },
  { path: '/nearby', name: 'nearby', component: nearby, meta: { requiresAuth: true } }
]

const router = new Router({
  routes
})

export default router
