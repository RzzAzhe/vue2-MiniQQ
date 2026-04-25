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
        <mu-text-field hintText="搜索联系人名称"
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
      availableFriends: state => state.availableFriends
    })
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
      this.searchResults = this.availableFriends.filter(friend =>
        friend.name.toLowerCase().includes(keyword)
      )
    },
    handleAddFriend(item) {
      if (this.isAlreadyFriend(item._id)) {
        return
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
