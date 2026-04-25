<template>
  <div class="top-wrap">
    <mu-appbar class="top-nav"
               :zDepth="0">

      <mu-avatar slot="left"
                 :src="avatar"
                 :size="30"
                 @click="showSidebar_x(true)" />

      <div slot="default"
           class="title">
        <div class="title-item">{{headerTitle}}</div>
      </div>

      <div class="right-icons" slot="right">
        <mu-icon value="search"
                 color="#2e2c6b"
                 @click="showSearch" />
        <mu-icon v-if="headerTitle === '消息'"
                 value="add"
                 color="#2e2c6b"
                 class="add-icon"
                 @click="showCreateGroup" />
      </div>
    </mu-appbar>

  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex'
export default {
  name: 'topNav',
  computed: mapState({
    avatar: state => state.data.self.avatar,
    headerTitle: 'headerTitle'
  }),
  methods: {
    ...mapMutations(['showSidebar', 'showSearch', 'showCreateGroup']),
    showSidebar_x(flag) {
      this.showSidebar({ flag })
    }
  }
}
</script>

<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'

.mu-appbar
    position: absolute
    top: 0
    left: 0
    width: 100%
    height: 100%
    background: color-w
    .mu-avatar
      margin-left:12px
    .title
      padding-right: 12px
      .title-item
        margin: 0 auto
        width: 48%
        height: 34px
        line-height: 30px
        text-align: center
        border: 1px solid color-b
        border-radius: 4px
        font-weight: 500
        background: color-b
        color: color-w
    .right-icons
      display: flex
      align-items: center
      padding-right: 12px
      .mu-icon
        cursor: pointer
        margin-left: 16px
      .add-icon
        font-size: 24px
</style>

