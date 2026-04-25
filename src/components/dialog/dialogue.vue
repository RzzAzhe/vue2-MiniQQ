<template>
  <div>
    <div class="dialogue"
         v-for="item of messageList_x"
         :key="item.timestamp || item.message">
      <mu-list-item :disableRipple="true">
        <mu-avatar :src="getAvatar(item._id, item.senderId)"
                   :slot="item._id===0?'rightAvatar':'leftAvatar'" />
        <span :slot="item._id===0?'after':'title'">
                    <span class="content" style="color: rgba(0, 0, 0, .9)">{{item.message}}</span>
        </span>
      </mu-list-item>
    </div>

  </div>
</template>
<script>
import { mapGetters, mapState } from 'vuex'

export default {
  name: 'dialogue',
  props: ['userData'],
  computed: {
    ...mapGetters(['nowMessageList', 'nowGroupMessageList']),
    ...mapState(['activeId', 'activeGroupId']),
    isGroupChat() {
      return this.activeGroupId > 0
    },
    messageList_x() {
      if (this.isGroupChat) {
        let message = this.nowGroupMessageList.find(x => x._id === this.activeGroupId)
        return message && message.list ? message.list : []
      }
      if (!this.userData || !this.userData.friend) {
        return []
      }
      let message = this.nowMessageList.find(x => x._id === this.userData.friend._id)
      return message && message.list ? message.list : []
    }
  },
  methods: {
    getAvatar(senderId, originalSenderId) {
      if (senderId === 0) {
        return (this.userData && this.userData.self && this.userData.self.avatar) || '/static/images/lazy.jpg'
      }
      if (this.isGroupChat && this.userData && this.userData.group) {
        const members = this.userData.group.members || []
        const member = members.find(m => m._id === senderId)
        if (member) {
          return member.avatar
        }
      }
      return (this.userData && this.userData.friend && this.userData.friend.avatar) || '/static/images/lazy.jpg'
    }
  },
  updated() {
    this.$emit('scrollC')
  }
}
</script>
<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'
.dialogue
  margin-top: 10px
  font-size: 16px
  background: color-g
  .content
    display: inline-block
    padding: 1.5vh
    background: #fff
</style>
