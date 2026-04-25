<template>
  <div>
    <mu-list v-if="isAjax && allMessageList && allMessageList.length > 0">
      <div v-for="(item, index) of allMessageList"
           :class="[{swipeleft: isSwipe[index]},'wrap']"
           @click="handleItemClick(item)"
           ref="child"
           :key="`${item.isGroup ? 'g' : 'f'}_${item._id}`">

        <mu-list-item :title="getItemName(item)"
                      :describeLine="1"
                      :disableRipple="true"
                      class="list-item">
          <mu-avatar :src="getItemAvatar(item)"
                     slot="leftAvatar" />
          <span slot="describe">
            <span v-if="drafts[item._id]" style="color: #ff9800">[草稿] </span>
            <span style="color: rgba(0, 0, 0, .5)">{{getLastMessage(item)}}</span>
          </span>
          <div class="item-right"
               slot="right">
            <span class="time">{{getLastTime(item)}}</span>
            <mu-badge v-if="item.unreadCount > 0" :content="`${item.unreadCount}`" />
          </div>
        </mu-list-item>
        <div class="delete"
             @click.stop="removeItem(item)">删除</div>
      </div>
    </mu-list>
    <div v-else-if="isAjax" class="empty-message">
      <p>暂无消息</p>
    </div>
  </div>
</template>
<script>
import { mapState, mapGetters, mapMutations } from 'vuex'

export default {
  name: 'message',
  data() {
    return {
      isSwipe: []
    }
  },
  computed: {
    ...mapGetters(['nowMessageList', 'nowGroupMessageList']),
    ...mapState(['isAjax', 'drafts']),
    allMessageList() {
      const friendList = this.nowMessageList.map(item => ({
        ...item,
        isGroup: false
      }))
      const groupList = this.nowGroupMessageList.map(item => ({
        ...item,
        isGroup: true
      }))
      return [...friendList, ...groupList].sort((a, b) => {
        const aTime = a.list && a.list.length > 0 ? a.list[a.list.length - 1].timestamp : 0
        const bTime = b.list && b.list.length > 0 ? b.list[b.list.length - 1].timestamp : 0
        return bTime - aTime
      })
    }
  },
  watch: {
    allMessageList: {
      immediate: true,
      handler(newList) {
        this.isSwipe = newList.map(() => false)
      }
    }
  },
  methods: {
    ...mapMutations(['showDialog', 'getActiveId', 'zeroRemove', 'removeMessage', 'markAsRead', 'getActiveGroupId', 'markGroupAsRead']),
    getItemName(item) {
      if (item.isGroup) {
        return (item.group && item.group.name) || '群聊'
      }
      return (item.friend && item.friend.name) || '未知'
    },
    getItemAvatar(item) {
      if (item.isGroup) {
        return (item.group && item.group.avatar) || '/static/images/lazy.jpg'
      }
      return (item.friend && item.friend.avatar) || '/static/images/lazy.jpg'
    },
    getLastMessage(item) {
      if (this.drafts[item._id]) {
        return this.drafts[item._id]
      }
      if (item.list && item.list.length > 0) {
        return item.list[item.list.length - 1].message
      }
      return ''
    },
    getLastTime(item) {
      if (item.list && item.list.length > 0) {
        return item.list[item.list.length - 1].time
      }
      return ''
    },
    handleItemClick(item) {
      if (item.isGroup) {
        this.getActiveGroupId({ activeGroupId: item._id })
        this.markGroupAsRead({ _id: item._id })
      } else {
        this.getActiveId({ activeId: item._id })
        this.markAsRead({ _id: item._id })
      }
      this.showDialog()
    },
    removeItem(item) {
      if (item.isGroup) {
        this.$store.commit('removeGroupMessage', { _id: item._id })
      } else {
        this.removeMessage({ _id: item._id })
      }
    },
    initSwipe() {
      if (!this.$refs.child || this.$refs.child.length === 0) {
        return
      }
      const elements = Array.isArray(this.$refs.child) ? this.$refs.child : [this.$refs.child]
      elements.forEach((element, index) => {
        if (element._swipeInitialized) {
          return
        }
        element._swipeInitialized = true
        let x, y, X, Y, swipeX, swipeY
        element.addEventListener('touchstart', e => {
          x = e.changedTouches[0].pageX
          y = e.changedTouches[0].pageY
          swipeX = true
          swipeY = true
          this.isSwipe = this.isSwipe.map(() => false)
        })
        element.addEventListener('touchmove', e => {
          X = e.changedTouches[0].pageX
          Y = e.changedTouches[0].pageY
          if (swipeX && Math.abs(X - x) - Math.abs(Y - y) > 0) {
            e.stopPropagation()
            if (X - x > 10) {
              e.preventDefault()
              this.$set(this.isSwipe, index, false)
            }
            if (x - X > 10) {
              e.preventDefault()
              this.$set(this.isSwipe, index, true)
            }
            swipeY = false
          }
          if (swipeY && Math.abs(X - x) - Math.abs(Y - y) < 0) {
            swipeX = false
          }
        })
      })
    }
  },
  updated() {
    this.$nextTick(() => {
      this.initSwipe()
    })
  },
  mounted() {
    this.$nextTick(() => {
      this.initSwipe()
    })
  }
}
</script>
<style lang="stylus">
@import '../../common/stylus/mixin.styl'
.mu-list
  overflow: hidden
  background: color-g
  .swipeleft
    transform:translateX(-20%)
  .wrap
    width: 125%
    overflow: hidden
    transition:all 0.3s linear
    border-b-1px(rgba(0,0,0,.1))
    .list-item
      float: left
      width:80%
      height: 10vh
      background: color-w
      transition:all 0.3s linear
    .delete
      float: right
      display: block
      height: 10vh
      line-height: 10vh
      width: 20%
      text-align: center
      font-size: 1.2em
      font-weight: 500
      color: color-w
      background: #ff1744
  .item-right
    position:relative
    .time
      display: inline-block
      position: absolute
      top: -10px
      left: -16px
    .mu-badge
      display: inline-block
      position: absolute
      top: 0
      left: -10px
      border-radius: 5px

.empty-message
  display: flex
  justify-content: center
  align-items: center
  padding: 50px
  color: #999
</style>
