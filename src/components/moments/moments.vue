<template>
  <div class="moments">
    <div class="moments-header">
      <div class="cover">
        <mu-appbar title="朋友圈" :zDepth="0">
          <mu-icon-button icon="arrow_back" slot="left" @click="goBack" />
        </mu-appbar>
        <div class="user-info">
          <span class="user-name">{{userData.name}}</span>
          <mu-avatar :src="userData.avatar" :size="64" class="user-avatar" />
        </div>
      </div>
    </div>

    <div class="moments-list">
      <div class="moment-item" v-for="(moment, index) in moments" :key="moment.id">
        <mu-avatar :src="moment.avatar" :size="40" class="moment-avatar" />
        <div class="moment-content">
          <div class="moment-name">{{moment.name}}</div>
          <div class="moment-text">{{moment.content}}</div>
          <div class="moment-images" v-if="moment.images && moment.images.length > 0">
            <img v-for="(img, imgIndex) in moment.images" :key="imgIndex" :src="img" class="moment-image" />
          </div>
          <div class="moment-time">
            <span>{{moment.time}}</span>
            <mu-icon-button icon="chat_bubble_outline" :size="16" @click="toggleComment(index)" />
          </div>

          <div class="moment-likes" v-if="moment.likes && moment.likes.length > 0">
            <mu-icon value="favorite" color="#f44336" :size="14" />
            <span>{{moment.likes.join('、')}}</span>
          </div>

          <div class="moment-comments" v-if="moment.comments && moment.comments.length > 0">
            <div class="comment-item" v-for="(comment, commentIndex) in moment.comments" :key="commentIndex">
              <span class="comment-name">{{comment.name}}：</span>
              <span class="comment-text">{{comment.content}}</span>
            </div>
          </div>

          <div class="comment-input" v-show="activeCommentIndex === index">
            <mu-text-field
              v-model="commentText"
              placeholder="评论..."
              :fullWidth="true"
              underLineColor="#2e2c6b"
              @keyup.enter="addComment(index)"
            />
            <mu-flat-button color="primary" @click="addComment(index)">发送</mu-flat-button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex'

export default {
  name: 'moments',
  data() {
    return {
      activeCommentIndex: -1,
      commentText: ''
    }
  },
  computed: {
    ...mapState(['data', 'moments']),
    userData() {
      return this.data.self || {}
    }
  },
  methods: {
    ...mapMutations(['changTitle', 'addMomentComment']),
    goBack() {
      this.$router.push('/discover')
    },
    toggleComment(index) {
      if (this.activeCommentIndex === index) {
        this.activeCommentIndex = -1
      } else {
        this.activeCommentIndex = index
        this.commentText = ''
      }
    },
    addComment(index) {
      if (!this.commentText || !this.commentText.trim()) {
        return
      }
      const comment = {
        name: this.userData.name || '我',
        content: this.commentText.trim(),
        time: this.formatTime(Date.now())
      }
      this.addMomentComment({
        momentId: this.moments[index].id,
        comment: comment
      })
      this.commentText = ''
      this.activeCommentIndex = -1
    },
    formatTime(timestamp) {
      const now = new Date()
      const msgDate = new Date(timestamp)
      const isToday = now.toDateString() === msgDate.toDateString()
      const isYesterday = new Date(now - 86400000).toDateString() === msgDate.toDateString()

      const hours = msgDate.getHours().toString().padStart(2, '0')
      const minutes = msgDate.getMinutes().toString().padStart(2, '0')

      if (isToday) {
        return `${hours}:${minutes}`
      } else if (isYesterday) {
        return `昨天 ${hours}:${minutes}`
      } else {
        const month = (msgDate.getMonth() + 1).toString().padStart(2, '0')
        const day = msgDate.getDate().toString().padStart(2, '0')
        return `${month}/${day} ${hours}:${minutes}`
      }
    }
  },
  mounted() {
    this.changTitle({ title: '朋友圈' })
  }
}
</script>

<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'

.moments
  position: absolute
  z-index: 102
  top: 0
  left: 0
  width: 100%
  height: 100vh
  background: color-g
  overflow-y: auto

  .moments-header
    .cover
      position: relative
      height: 35vh
      background-image: url('/static/images/avatar.jpg')
      background-size: cover
      background-position: center

      &:after
        position: absolute
        top: 0
        left: 0
        width: 100%
        height: 100%
        background: rgba(0,0,0,0.3)
        content: ''

      .mu-appbar
        position: relative
        z-index: 1
        background: rgba(0,0,0,0)
        color: #fff

      .user-info
        position: absolute
        z-index: 1
        right: 20px
        bottom: -32px
        display: flex
        align-items: flex-end

        .user-name
          font-size: 18px
          color: #fff
          font-weight: 500
          margin-right: 16px
          text-shadow: 1px 1px 2px rgba(0,0,0,0.5)

        .user-avatar
          border: 2px solid #fff

  .moments-list
    padding-top: 40px
    background: color-w

    .moment-item
      display: flex
      padding: 12px 16px
      border-bottom: 1px solid #eee

      .moment-avatar
        margin-right: 12px
        flex-shrink: 0

      .moment-content
        flex: 1
        min-width: 0

        .moment-name
          font-size: 15px
          font-weight: 500
          color: #576b95
          margin-bottom: 6px

        .moment-text
          font-size: 15px
          color: #333
          line-height: 1.5
          margin-bottom: 8px

        .moment-images
          display: flex
          flex-wrap: wrap
          margin-bottom: 8px

          .moment-image
            width: 80px
            height: 80px
            object-fit: cover
            margin-right: 4px
            margin-bottom: 4px
            border-radius: 4px

        .moment-time
          display: flex
          justify-content: space-between
          align-items: center
          font-size: 12px
          color: #999
          margin-bottom: 8px

          .mu-icon-button
            padding: 0
            width: 24px
            height: 24px

        .moment-likes
          display: flex
          align-items: center
          background: #f7f7f7
          padding: 6px 8px
          border-radius: 4px
          font-size: 13px
          color: #576b95
          margin-bottom: 4px

          .mu-icon
            margin-right: 4px

        .moment-comments
          background: #f7f7f7
          padding: 6px 8px
          border-radius: 4px

          .comment-item
            font-size: 13px
            line-height: 1.5
            margin-bottom: 4px

            &:last-child
              margin-bottom: 0

            .comment-name
              color: #576b95
              font-weight: 500

            .comment-text
              color: #333

        .comment-input
          display: flex
          align-items: center
          margin-top: 8px
          padding: 8px
          background: #f7f7f7
          border-radius: 4px

          .mu-text-field
            flex: 1
            margin-right: 8px

          .mu-button
            min-width: 48px
            padding: 0
</style>
