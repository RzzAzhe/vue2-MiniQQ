<template>
  <mu-drawer :open="sidebar.open"
             :docked="sidebar.docked"
             @close="showSidebar()">

    <div class="content">
      <div class="top">
        <mu-avatar :src="self.avatar"
                   :size="96"
                   @click="showPersonindex_x" />
        <span class="name">{{self.name}}</span>
        <span class="account">账号: {{currentUser ? currentUser.account : ''}}</span>
      </div>
      <div class="bottom">
        <span>{{self.explain}}</span>
      </div>
    </div>

    <mu-list-item title="相册"
                  @click.native="goToAlbum">
      <mu-icon slot="left"
               value="photo_album"
               color="#2e2c6b" />
    </mu-list-item>
    <mu-list-item title="收藏">
      <mu-icon slot="left"
               value="grade"
               color="#2e2c6b" />
    </mu-list-item>
    <mu-list-item title="钱包">
      <mu-icon slot="left"
               value="send"
               color="#2e2c6b" />
    </mu-list-item>
    <mu-list-item title="文件">
      <mu-icon slot="left"
               value="drafts"
               color="#2e2c6b" />
    </mu-list-item>

    <mu-list-item :title="darkMode ? '浅色模式' : '深色模式'"
                  @click.native="toggleDarkMode_x">
      <mu-icon slot="left"
               :value="darkMode ? 'light_mode' : 'dark_mode'"
               color="#2e2c6b" />
    </mu-list-item>

    <mu-list-item title="退出登录"
                  @click.native="handleLogout">
      <mu-icon slot="left"
               value="exit_to_app"
               color="#ff1744" />
    </mu-list-item>

    <mu-list-item title="关闭"
                  @click.native="showSidebar">
      <mu-icon slot="left"
               value="close"
               color="#2e2c6b" />
    </mu-list-item>
  </mu-drawer>
</template>

<script>
import { mapState, mapMutations } from 'vuex'
export default {
  name: 'sidebar',
  computed: mapState({
    sidebar: 'sidebar',
    self: state => state.data.self,
    darkMode: 'darkMode',
    currentUser: 'currentUser'
  }),
  methods: {
    ...mapMutations(['showSidebar', 'showPersonindex', 'toggleDarkMode', 'logout']),
    showPersonindex_x() {
      this.showSidebar()
      this.showPersonindex()
    },
    toggleDarkMode_x() {
      this.toggleDarkMode()
    },
    goToAlbum() {
      this.showSidebar()
      this.$router.push('/album')
    },
    handleLogout() {
      this.showSidebar()
      this.logout()
      this.$router.push('/login')
    }
  }
}

</script>
<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'
.mu-drawer
  color: color-b
  .content
    position: relative
    height: 30vh
    padding-top: 1px
    margin-bottom: 50px
    .top
      padding: 20px
      .name
        position: absolute
        display: inline-block
        top: 5vh/*偏移*/
        left: 56% /*偏移*/
        font-size: 1.8em
      .account
        position: absolute
        display: inline-block
        top: 12vh
        left: 56%
        font-size: 0.9em
        color: rgba(0, 0, 0, 0.6)
    .bottom
      padding: 20px
      padding-left: 40px

</style>
