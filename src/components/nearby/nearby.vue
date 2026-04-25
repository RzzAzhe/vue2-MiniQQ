<template>
  <div class="nearby">
    <mu-appbar title="附近的人" :zDepth="0">
      <mu-icon-button icon="arrow_back" slot="left" @click="goBack" />
    </mu-appbar>

    <div class="map-container">
      <div class="map">
        <div class="map-grid"></div>

        <div class="user-marker self-marker" :style="{ left: selfPosition.left + '%', top: selfPosition.top + '%' }">
          <mu-avatar :src="userData.avatar" :size="44" class="marker-avatar" />
          <div class="marker-label self-label">我</div>
          <div class="pulse-ring"></div>
        </div>

        <div
          class="user-marker"
          v-for="user in nearbyUsers"
          :key="user._id"
          :style="{ left: user.position.left + '%', top: user.position.top + '%' }"
          @click="showUserInfo(user)"
        >
          <mu-avatar :src="user.avatar" :size="40" class="marker-avatar" />
          <div class="marker-label">{{user.name}}</div>
        </div>
      </div>

      <div class="user-info-panel" v-if="selectedUser">
        <div class="panel-header">
          <mu-avatar :src="selectedUser.avatar" :size="56" />
          <div class="user-detail">
            <div class="user-name">{{selectedUser.name}}</div>
            <div class="user-distance">距离: {{selectedUser.distance}}</div>
          </div>
          <mu-icon-button icon="close" @click="closeUserInfo" />
        </div>

        <div class="panel-content">
          <mu-list-item title="性别" :describeText="selectedUser.gender" disabled>
            <mu-icon value="person" color="#2e2c6b" slot="left" />
          </mu-list-item>
          <mu-divider />
          <mu-list-item title="签名" :describeText="selectedUser.explain" disabled>
            <mu-icon value="chat" color="#2e2c6b" slot="left" />
          </mu-list-item>
          <mu-divider />
          <mu-list-item title="距离" :describeText="selectedUser.distance" disabled>
            <mu-icon value="location_on" color="#2e2c6b" slot="left" />
          </mu-list-item>
        </div>

        <div class="panel-actions">
          <mu-flat-button color="primary" @click="handleAddFriend">
            <mu-icon value="person_add" left />添加好友
          </mu-flat-button>
          <mu-flat-button color="primary" @click="handleChat" v-if="isFriend">
            <mu-icon value="chat" left />开始聊天
          </mu-flat-button>
        </div>
      </div>
    </div>

    <div class="refresh-tip" v-if="!isLoading">
      <span>点击地图上的头像查看附近的人</span>
    </div>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex'

export default {
  name: 'nearby',
  data() {
    return {
      isLoading: false,
      selectedUser: null,
      selfPosition: {
        left: 50,
        top: 50
      },
      nearbyUsers: []
    }
  },
  computed: {
    ...mapState(['data', 'availableFriends', 'dialog']),
    userData() {
      return this.data.self || {}
    },
    friends() {
      return this.data.friends || []
    },
    isFriend() {
      if (!this.selectedUser) return false
      const selectedId = Number(this.selectedUser._id)
      return this.friends.some(f => Number(f._id) === selectedId)
    }
  },
  methods: {
    ...mapMutations(['changTitle', 'showDialog', 'getActiveId', 'addFriend']),
    goBack() {
      this.$router.push('/discover')
    },
    initNearbyUsers() {
      const baseUsers = [
        {
          _id: 201,
          avatar: '/static/images/avatar1.jpg',
          name: '张伟',
          gender: '男',
          email: 'zhangwei@qq.com',
          phone: '13912345678',
          address: '北京市朝阳区',
          explain: '热爱生活，喜欢运动',
          about: '一个热爱生活的程序员',
          distance: '200米',
          position: { left: 30, top: 30 }
        },
        {
          _id: 202,
          avatar: '/static/images/avatar2.jpg',
          name: '李娜',
          gender: '女',
          email: 'lina@qq.com',
          phone: '13898765432',
          address: '北京市海淀区',
          explain: '喜欢旅行和美食',
          about: '产品经理，热爱生活',
          distance: '500米',
          position: { left: 70, top: 25 }
        },
        {
          _id: 203,
          avatar: '/static/images/avatar3.jpg',
          name: '王强',
          gender: '男',
          email: 'wangqiang@qq.com',
          phone: '13711223344',
          address: '北京市西城区',
          explain: '音乐爱好者',
          about: 'UI设计师，追求完美',
          distance: '800米',
          position: { left: 25, top: 65 }
        },
        {
          _id: 204,
          avatar: '/static/images/lazy.jpg',
          name: '刘洋',
          gender: '男',
          email: 'liuyang@qq.com',
          phone: '13655667788',
          address: '北京市东城区',
          explain: '健身达人',
          about: '热爱运动，保持健康',
          distance: '1.2公里',
          position: { left: 75, top: 70 }
        },
        {
          _id: 205,
          avatar: '/static/images/avatar.jpg',
          name: '赵敏',
          gender: '女',
          email: 'zhaomin@qq.com',
          phone: '13599887766',
          address: '北京市丰台区',
          explain: '读书使人进步',
          about: '喜欢阅读和写作',
          distance: '1.5公里',
          position: { left: 60, top: 80 }
        }
      ]

      this.nearbyUsers = baseUsers
    },
    showUserInfo(user) {
      this.selectedUser = user
    },
    closeUserInfo() {
      this.selectedUser = null
    },
    handleAddFriend() {
      if (!this.selectedUser) return

      const selectedId = Number(this.selectedUser._id)
      const isAlreadyFriend = this.$store.state.data.friends.some(f => Number(f._id) === selectedId)
      if (isAlreadyFriend) {
        this.handleChat()
        return
      }

      const isInAvailable = this.availableFriends.some(f => Number(f._id) === selectedId)
      if (!isInAvailable) {
        this.$store.commit('addAvailableFriend', { friend: this.selectedUser })
      }

      this.addFriend({ friendId: selectedId })

      this.getActiveId({ activeId: selectedId })

      this.$nextTick(() => {
        if (!this.$store.state.dialog) {
          this.showDialog()
        }
        this.closeUserInfo()
      })
    },
    handleChat() {
      if (!this.selectedUser) return
      const userId = Number(this.selectedUser._id)
      this.getActiveId({ activeId: userId })

      this.$nextTick(() => {
        if (!this.$store.state.dialog) {
          this.showDialog()
        }
        this.closeUserInfo()
      })
    }
  },
  mounted() {
    this.changTitle({ title: '附近的人' })
    this.initNearbyUsers()
  }
}
</script>

<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'

.nearby
  position: absolute
  z-index: 102
  top: 0
  left: 0
  width: 100%
  height: 100vh
  background: color-g
  display: flex
  flex-direction: column

  .mu-appbar
    background: color-w
    color: color-b
    flex-shrink: 0

  .map-container
    flex: 1
    position: relative
    overflow: hidden

    .map
      position: absolute
      top: 0
      left: 0
      width: 100%
      height: 100%
      background: linear-gradient(135deg, #e8f5e9 0%, #c8e6c9 50%, #a5d6a7 100%)

      .map-grid
        position: absolute
        top: 0
        left: 0
        width: 100%
        height: 100%
        background-image:
          linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px),
          linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)
        background-size: 50px 50px

      .user-marker
        position: absolute
        transform: translate(-50%, -100%)
        cursor: pointer
        transition: transform 0.2s ease
        z-index: 10

        &:hover
          transform: translate(-50%, -100%) scale(1.1)

        .marker-avatar
          border: 3px solid #fff
          box-shadow: 0 2px 8px rgba(0,0,0,0.2)

        .marker-label
          position: absolute
          left: 50%
          bottom: -20px
          transform: translateX(-50%)
          background: rgba(0,0,0,0.7)
          color: #fff
          font-size: 12px
          padding: 2px 8px
          border-radius: 10px
          white-space: nowrap

      .self-marker
        z-index: 20

        .marker-avatar
          border-color: #4caf50

        .marker-label
          background: #4caf50

        .pulse-ring
          position: absolute
          top: 50%
          left: 50%
          transform: translate(-50%, -50%)
          width: 60px
          height: 60px
          border-radius: 50%
          background: rgba(76, 175, 80, 0.3)
          animation: pulse 2s infinite
          z-index: -1

  .user-info-panel
    position: absolute
    bottom: 0
    left: 0
    right: 0
    background: #fff
    border-radius: 16px 16px 0 0
    box-shadow: 0 -2px 10px rgba(0,0,0,0.1)
    z-index: 100
    animation: slideUp 0.3s ease

    .panel-header
      display: flex
      align-items: center
      padding: 16px
      border-bottom: 1px solid #eee

      .user-detail
        flex: 1
        margin-left: 16px

        .user-name
          font-size: 18px
          font-weight: 500
          color: #333

        .user-distance
          font-size: 14px
          color: #999
          margin-top: 4px

    .panel-content
      background: color-g

      .mu-list-item
        background: #fff

    .panel-actions
      display: flex
      justify-content: space-around
      padding: 12px
      background: #fff
      border-top: 1px solid #eee

  .refresh-tip
    position: absolute
    bottom: 20px
    left: 50%
    transform: translateX(-50%)
    background: rgba(0,0,0,0.6)
    color: #fff
    padding: 8px 16px
    border-radius: 20px
    font-size: 12px
    z-index: 50

@keyframes pulse
  0%
    transform: translate(-50%, -50%) scale(1)
    opacity: 1
  100%
    transform: translate(-50%, -50%) scale(1.5)
    opacity: 0

@keyframes slideUp
  from
    transform: translateY(100%)
  to
    transform: translateY(0)
</style>
