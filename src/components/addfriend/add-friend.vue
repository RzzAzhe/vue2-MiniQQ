<template>
  <div class="add-friend">
    <mu-appbar title="添加朋友"
               :zDepth="0">
      <mu-icon-button icon="arrow_back"
                      slot="left"
                      @click="handleBack" />
    </mu-appbar>

    <div class="content">
      <div class="search-section">
        <mu-text-field hintText="搜索联系人名称或账号"
                       v-model="searchKeyword"
                       fullWidth
                       @keyup.enter.native="handleSearch">
          <mu-icon value="search" slot="prefix" color="#999" />
        </mu-text-field>
        <mu-flat-button
                   @click="handleSearch"
                   style="margin-top: 8px">
          搜索
        </mu-flat-button>
      </div>

      <div class="result-section" v-if="searchResults.length > 0">
        <div class="section-title">搜索结果</div>
        <mu-list>
          <div v-for="item of searchResults"
               :key="item._id"
               class="friend-item">
            <mu-list-item :title="item.name"
                          :secondaryText="item.explain"
                          :disableRipple="true">
              <mu-avatar :src="item.avatar"
                         slot="leftAvatar" />
              <mu-flat-button
                         slot="right"
                         :disabled="isAlreadyFriend(item._id)"
                         @click="handleAddFriend(item)"
                         :class="{ 'btn-add': !isAlreadyFriend(item._id) }">
                {{isAlreadyFriend(item._id) ? '已添加' : '添加'}}
              </mu-flat-button>
            </mu-list-item>
            <mu-divider inset/>
          </div>
        </mu-list>
      </div>

      <div class="available-section" v-else-if="searchKeyword === ''">
        <div class="section-title">推荐联系人</div>
        <mu-list>
          <div v-for="item of availableFriends"
               :key="item._id"
               class="friend-item">
            <mu-list-item :title="item.name"
                          :secondaryText="item.explain"
                          :disableRipple="true">
              <mu-avatar :src="item.avatar"
                         slot="leftAvatar" />
              <mu-flat-button
                         slot="right"
                         :disabled="isAlreadyFriend(item._id)"
                         @click="handleAddFriend(item)"
                         :class="{ 'btn-add': !isAlreadyFriend(item._id) }">
                {{isAlreadyFriend(item._id) ? '已添加' : '添加'}}
              </mu-flat-button>
            </mu-list-item>
            <mu-divider inset/>
          </div>
        </mu-list>
      </div>

      <div class="empty-section" v-else>
        <div class="empty-text">未找到该联系人</div>
      </div>
    </div>

    <mu-snackbar :open="showSuccess"
                 :message="successMessage"
                 @close="showSuccess = false"
                 color="success">
    </mu-snackbar>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex'

const defaultUsersData = [
  {
    _id: 0,
    account: '1',
    avatar: '/static/images/avatar.jpg',
    name: '张小凡',
    gender: '女',
    email: 'zhangxiaofan@qq.com',
    phone: '13645678090',
    address: '北京市朝阳区',
    explain: '生活不止眼前的苟且，还有诗和远方。',
    about: '热爱生活，热爱编程。'
  },
  {
    _id: 1,
    account: '2',
    avatar: '/static/images/avatar1.jpg',
    name: '李明',
    gender: '男',
    email: 'liming@qq.com',
    phone: '17841231345',
    address: '上海市浦东新区',
    explain: '努力工作，快乐生活。',
    about: '一名前端开发者，热爱技术。'
  },
  {
    _id: 2,
    account: '3',
    avatar: '/static/images/avatar2.jpg',
    name: '王芳',
    gender: '女',
    email: 'wangfang@qq.com',
    phone: '13552343267',
    address: '广州市天河区',
    explain: '每一天都是新的开始。',
    about: '产品经理，关注用户体验。'
  },
  {
    _id: 3,
    account: '4',
    avatar: '/static/images/avatar3.jpg',
    name: '陈静',
    gender: '女',
    email: 'chenjing@qq.com',
    phone: '15812342198',
    address: '深圳市南山区',
    explain: '保持好奇心，不断学习。',
    about: 'UI设计师，追求完美的视觉效果。'
  }
]

export default {
  name: 'addFriend',
  data() {
    return {
      searchKeyword: '',
      searchResults: [],
      showSuccess: false,
      successMessage: ''
    }
  },
  computed: {
    ...mapState({
      friends: state => state.data.friends,
      availableFriends: state => state.availableFriends,
      users: 'users',
      currentUser: 'currentUser'
    }),
    allSearchableUsers() {
      const searchable = []
      const addedIds = new Set()

      const currentUserId = this.currentUser ? this.currentUser._id : null

      const allUsers = []
      const userMap = {}

      defaultUsersData.forEach(user => {
        allUsers.push({ ...user })
        userMap[user._id] = { ...user }
      })

      this.users.forEach(user => {
        if (userMap[user._id]) {
          userMap[user._id] = { ...userMap[user._id], ...user }
        } else {
          allUsers.push({ ...user })
          userMap[user._id] = { ...user }
        }
      })

      this.availableFriends.forEach(user => {
        if (userMap[user._id]) {
          userMap[user._id] = { ...userMap[user._id], ...user }
        } else {
          allUsers.push({ ...user })
          userMap[user._id] = { ...user }
        }
      })

      allUsers.forEach(user => {
        if (currentUserId !== null && user._id === currentUserId) {
          return
        }
        if (!addedIds.has(user._id)) {
          addedIds.add(user._id)
          searchable.push({
            _id: user._id,
            avatar: user.avatar || '/static/images/lazy.jpg',
            name: user.name,
            gender: user.gender || '男',
            email: user.email || '',
            phone: user.phone || '',
            address: user.address || '',
            explain: user.explain || '这个人很懒，什么都没写',
            about: user.about || '',
            account: user.account || user._id.toString()
          })
        }
      })

      return searchable
    }
  },
  methods: {
    ...mapMutations(['showAddFriend', 'addFriend']),
    isAlreadyFriend(id) {
      return this.friends.some(friend => friend._id === id)
    },
    handleSearch() {
      if (!this.searchKeyword.trim()) {
        this.searchResults = []
        return
      }
      const keyword = this.searchKeyword.toLowerCase()
      this.searchResults = this.allSearchableUsers.filter(friend => {
        const nameMatch = friend.name && friend.name.toLowerCase().includes(keyword)
        const accountMatch = friend.account && friend.account.toString().toLowerCase().includes(keyword)
        const idMatch = friend._id.toString().includes(keyword)
        return nameMatch || accountMatch || idMatch
      })
    },
    handleAddFriend(item) {
      if (this.isAlreadyFriend(item._id)) {
        return
      }
      const existingInAvailable = this.availableFriends.find(f => f._id === item._id)
      if (!existingInAvailable) {
        this.$store.commit('addAvailableFriend', { friend: item })
      }
      this.addFriend({ friendId: item._id })
      this.successMessage = `已添加 ${item.name} 为好友`
      this.showSuccess = true
      setTimeout(() => {
        this.showSuccess = false
      }, 2000)
    },
    handleBack() {
      this.searchKeyword = ''
      this.searchResults = []
      this.showAddFriend()
    }
  }
}
</script>

<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'

.add-friend
  position: fixed
  top: 0
  left: 0
  width: 100vw
  height: 100vh
  background: #f5f5f5
  z-index: 999

  .mu-appbar
    position: fixed
    top: 0
    left: 0
    width: 100%
    background: color-w
    color: #333
    z-index: 100

  .content
    position: absolute
    top: 56px
    left: 0
    right: 0
    bottom: 0
    overflow-y: auto
    background: #f5f5f5

  .search-section
    background: #fff
    padding: 16px
    text-align: center

  .section-title
    padding: 8px 16px
    font-size: 14px
    color: #666
    background: #f5f5f5

  .result-section,
  .available-section
    background: #fff
    margin-top: 8px

  .friend-item
    background: #fff

  .btn-add
    color: #007aff
    font-weight: 500

  .empty-section
    display: flex
    justify-content: center
    align-items: center
    padding: 60px 20px

  .empty-text
    font-size: 16px
    color: #999
</style>
