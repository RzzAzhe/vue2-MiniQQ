<template>
  <div class="search">
    <mu-appbar :zDepth="0">

      <mu-icon-button icon="arrow_back"
                      slot="left"
                      @click="showSearch" />

      <mu-text-field class="appbar-search-field"
                     slot="default"
                     hintText="搜索好友或聊天记录..."
                     v-model="value"
                     @input="input" />
      <mu-icon-button icon="search"
                      slot="right" />
    </mu-appbar>

    <mu-list v-if="friendResults.length > 0">
      <mu-sub-header>好友</mu-sub-header>
      <div v-for="item of friendResults"
           :key="'friend-' + item._id">
        <mu-list-item :title="item.name"
                      :describeText="item.phone"
                      @click="showPersonindex_x(item._id)">
          <mu-avatar :src="item.avatar"
                     slot="leftAvatar" />
          <mu-icon value="chat_bubble"
                   slot="right" />
        </mu-list-item>
      </div>
    </mu-list>

    <mu-list v-if="messageResults.length > 0">
      <mu-sub-header>聊天记录</mu-sub-header>
      <div v-for="(item, index) of messageResults"
           :key="'msg-' + index">
        <mu-list-item :title="item.friendName"
                      :describeText="item.message"
                      :describeLine="2"
                      @click="openDialog_x(item.friendId)">
          <mu-avatar :src="item.avatar"
                     slot="leftAvatar" />
          <div slot="right"
               style="font-size: 12px; color: rgba(0,0,0,.5);">
            {{item.time}}
          </div>
        </mu-list-item>
      </div>
    </mu-list>

    <div v-if="value && friendResults.length === 0 && messageResults.length === 0"
         class="no-result">
      未找到相关结果
    </div>

  </div>
</template>
<script>
import { mapState, mapMutations } from 'vuex'
export default {
  name: 'search',
  data() {
    return {
      value: '',
      friendResults: [],
      messageResults: []
    }
  },
  computed: {
    ...mapState({
      friends: state => state.data.friends,
      messageList: state => state.messageList
    })
  },
  methods: {
    ...mapMutations(['showSearch', 'showPersonindex', 'getActiveId', 'showDialog', 'markAsRead']),
    // 点击展示个人主页
    showPersonindex_x(id) {
      this.showSearch()
      this.getActiveId({ activeId: id })
      this.showPersonindex()
    },
    // 点击打开聊天窗口
    openDialog_x(id) {
      this.showSearch()
      this.getActiveId({ activeId: id })
      this.markAsRead({ _id: id })
      this.showDialog()
    },
    input(val) {
      if (val === '') {
        this.friendResults = []
        this.messageResults = []
        return
      }

      const keyword = val.toLowerCase()

      // 搜索好友（名字或电话）
      this.friendResults = this.friends.filter(x => {
        return x.name.indexOf(val) !== -1 || x.phone.indexOf(val) !== -1
      })

      // 搜索聊天记录
      this.messageResults = []
      this.messageList.forEach(msgList => {
        const friend = this.friends.find(f => f._id === msgList._id)
        if (!friend) return

        msgList.list.forEach(msg => {
          if (msg.message && msg.message.toLowerCase().indexOf(keyword) !== -1) {
            this.messageResults.push({
              friendId: msgList._id,
              friendName: friend.name,
              avatar: friend.avatar,
              message: msg.message,
              time: msg.time || ''
            })
          }
        })
      })
    }
  }
}
</script>
<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'
.search
  position: absolute
  z-index: 102
  top: 0
  left: 0
  width: 100%
  height: 100vh
  background: color-g
  overflow-y: auto
  .mu-appbar
    height: 10vh
    color: #000
    background: color-w
  .no-result
    text-align: center
    padding-top: 20vh
    color: rgba(0, 0, 0, .5)
    font-size: 14px


</style>
