<template>
  <div>
    <div class="dialogue"
         v-for="item of messageList_x"
         :key="item.timestamp || item.message">
      <mu-list-item :disableRipple="true">
        <mu-avatar :src="getAvatar(item._id)"
                   :slot="item._id===0?'rightAvatar':'leftAvatar'" />
        <span :slot="item._id===0?'after':'title'">
                    <span class="content" style="color: rgba(0, 0, 0, .9)">{{item.message}}</span>
        </span>
      </mu-list-item>
    </div>
  
  </div>
</template>
<script>
import { mapGetters } from 'vuex'

export default {
  name: 'dialogue',
  props: ['userData'],
  computed: {
    ...mapGetters(['nowMessageList']),
    messageList_x() {
      if (!this.userData || !this.userData.friend) {
        return []
      }
      let message = this.nowMessageList.find(x => x._id === this.userData.friend._id)
      return message && message.list ? message.list : []
    }
  },
  methods: {
    getAvatar(senderId) {
      if (senderId === 0) {
        return (this.userData && this.userData.self && this.userData.self.avatar) || '/static/images/lazy.jpg'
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
