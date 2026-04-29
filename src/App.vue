<template>

  <div id="app">
    <template v-if="!isLoginPage">
      <div class="container-top">
        <div class="drawer"
             @click="showSidebar(true)"></div>
        <top-nav></top-nav>
      </div>
      <div class="container-content">
        <div class="patch"></div>
        <transition name="fade" mode="out-in">
          <router-view :key="$route.fullPath"></router-view>
        </transition>
        <div class="patch"></div>
      </div>
      <div class="container-bottom">
        <bottom-tab class="tab"></bottom-tab>
      </div>

      <my-sidebar style="z-index: 20141224;"></my-sidebar>

      <transition name="slide-right">
        <my-dialog class="my-dialog"
                   v-if="dialog"></my-dialog>
      </transition>

      <transition name="slide-up">
        <my-personindex class="my-personindex"
                        v-if="personindex"></my-personindex>
      </transition>

      <transition name="fade">
        <my-search v-if="search"></my-search>
      </transition>

      <transition name="slide-right">
        <my-create-group class="my-create-group"
                         v-if="createGroup"></my-create-group>
      </transition>

      <transition name="slide-right">
        <my-add-friend class="my-add-friend"
                       v-if="addFriend"></my-add-friend>
      </transition>

      <transition name="slide-right">
        <my-show-groups class="my-show-groups"
                        v-if="showGroups"></my-show-groups>
      </transition>
    </template>
    <template v-else>
      <router-view :key="$route.fullPath"></router-view>
    </template>

  </div>
</template>

<script>
import { mapState } from 'vuex'
// 加载需要用到的组件
import bottomTab from './components/bottomtab/bottom-tab'
import topNav from './components/topnav/top-nav'
import myDialog from './components/dialog/dialog'
import mySidebar from './components/sidebar/sidebar'
import myPersonindex from './components/personindex/personindex'
import mySearch from './components/search/search'
import myCreateGroup from './components/creategroup/create-group'
import myAddFriend from './components/addfriend/add-friend'
import myShowGroups from './components/showgroups/show-groups'

export default {
  name: 'app',
  components: {
    bottomTab,
    topNav,
    myDialog,
    mySidebar,
    myPersonindex,
    mySearch,
    myCreateGroup,
    myAddFriend,
    myShowGroups
  },
  computed: {
    ...mapState(['dialog', 'personindex', 'search', 'createGroup', 'addFriend', 'showGroups']),
    isLoginPage() {
      return this.$route.path === '/login'
    }
  },
  methods: {
    // 点击左侧打开侧边栏
    showSidebar(flag) {
      this.$store.commit('showSidebar', { flag })
    }
  }
}
</script>

<style lang="stylus">
@import './common/stylus/mixin.styl'

#app
  .color-b
    color:color-b
  position:relative
  min-height: 100vh
  width: 100%
  background:color-g
  .my-dialog
    position: absolute
  .my-personindex
    .mu-icon.material-icons
      color: color-b
  .container-top
    position: fixed
    z-index: 101
    top: 0
    left: 0
    width: 100%
    height: 10%
    .drawer
      position: fixed
      z-index: 1
      top: 0
      left: 0
      width: 6vw
      height: 100%
  .container-bottom
    position: fixed
    z-index:1
    bottom: 0
    left: 0
    width: 100%
    height: 10%
  .container-content
    width:100%
    .patch
      position: relative
      top: 0
      left: 0
      width: 100%
      height: 10.2vh
    .t-1
      color: color-b
    .mu-tab-text.has-icon
      margin-top: -4px
    .i-1
      font-size: 2.5em
      color: #64dd17
    .i-2
      font-size: 2.5em
      color: #f44336
    .i-3
      font-size: 2.5em
      color: #00bfa5
    .ii-1
      font-size: 2.5em
      color: #ffd600
    .ii-2
      font-size: 2.5em
      color: #ec407a
    .ii-3
      font-size: 2.5em
      color: #2962ff

.fade-enter-active, .fade-leave-active
  transition: opacity 0.3s ease

.fade-enter, .fade-leave-to
  opacity: 0

.slide-right-enter-active, .slide-right-leave-active
  transition: transform 0.3s ease, opacity 0.3s ease

.slide-right-enter
  transform: translateX(100%)
  opacity: 0

.slide-right-leave-to
  transform: translateX(100%)
  opacity: 0

.slide-up-enter-active, .slide-up-leave-active
  transition: transform 0.3s ease, opacity 0.3s ease

.slide-up-enter
  transform: translateY(100%)
  opacity: 0

.slide-up-leave-to
  transform: translateY(100%)
  opacity: 0

.dark-mode
  --color-w: #1a1a2e
  --color-g: #16213e
  --color-b: #e94560
  --text-primary: #eaeaea
  --text-secondary: #a0a0a0
  --border-color: #2a2a4a
</style>
