<template>
  <div class="create-group">
    <mu-appbar title="创建群聊"
               :zDepth="0">
      <mu-icon-button icon="arrow_back"
                      slot="left"
                      @click="handleBack" />
      <mu-flat-button
                 slot="right"
                 :disabled="selectedMembers.length === 0"
                 @click="handleCreate"
                 :class="{ 'btn-active': selectedMembers.length > 0 }">
        创建
      </mu-flat-button>
    </mu-appbar>

    <div class="content">
      <div class="search-section">
        <mu-text-field hintText="搜索"
                       v-model="searchKeyword"
                       fullWidth>
          <mu-icon value="search" slot="prefix" color="#999" />
        </mu-text-field>
      </div>

      <div class="selected-section" v-if="selectedMembers.length > 0">
        <div class="selected-title">已选：{{selectedMembers.length}}人</div>
        <div class="selected-list">
          <div v-for="item of selectedMembers"
               :key="item._id"
               class="selected-item"
               @click="toggleMember(item)">
            <mu-avatar :src="item.avatar" :size="36" />
            <div class="check-icon">
              <mu-icon value="check" color="#fff" :size="16" />
            </div>
          </div>
        </div>
      </div>

      <div class="friends-section">
        <div class="section-title">选择联系人</div>
        <mu-list>
          <div v-for="item of filteredFriends"
               :key="item._id"
               class="friend-item"
               @click="toggleMember(item)">
            <mu-list-item :title="item.name"
                          :disableRipple="true">
              <mu-avatar :src="item.avatar"
                         slot="leftAvatar" />
              <div slot="right" class="check-box">
                <mu-icon v-if="isSelected(item._id)"
                         value="check_circle"
                         :size="24"
                         color="#007aff" />
                <mu-icon v-else
                         value="radio_button_unchecked"
                         :size="24"
                         color="#ccc" />
              </div>
            </mu-list-item>
            <mu-divider inset/>
          </div>
        </mu-list>
      </div>
    </div>

    <mu-dialog :open="showNameDialog"
               title="群聊名称"
               @close="showNameDialog = false">
      <mu-text-field hintText="请输入群聊名称"
                     v-model="groupName"
                     fullWidth />
      <mu-flat-button
                 slot="actions"
                 @click="showNameDialog = false">
        取消
      </mu-flat-button>
      <mu-flat-button
                 slot="actions"
                 :disabled="!groupName.trim()"
                 @click="confirmCreate"
                 color="primary">
        确定
      </mu-flat-button>
    </mu-dialog>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex'

export default {
  name: 'createGroup',
  data() {
    return {
      searchKeyword: '',
      selectedMembers: [],
      showNameDialog: false,
      groupName: ''
    }
  },
  computed: {
    ...mapState({
      friends: state => state.data.friends
    }),
    filteredFriends() {
      if (!this.searchKeyword.trim()) {
        return this.friends
      }
      const keyword = this.searchKeyword.toLowerCase()
      return this.friends.filter(friend =>
        friend.name.toLowerCase().includes(keyword)
      )
    }
  },
  methods: {
    ...mapMutations(['showCreateGroup', 'createGroup']),
    isSelected(id) {
      return this.selectedMembers.some(member => member._id === id)
    },
    toggleMember(item) {
      const index = this.selectedMembers.findIndex(m => m._id === item._id)
      if (index !== -1) {
        this.selectedMembers.splice(index, 1)
      } else {
        this.selectedMembers.push(item)
      }
    },
    handleBack() {
      this.selectedMembers = []
      this.searchKeyword = ''
      this.showCreateGroup()
    },
    handleCreate() {
      if (this.selectedMembers.length === 0) {
        return
      }
      this.showNameDialog = true
    },
    confirmCreate() {
      if (!this.groupName.trim()) {
        return
      }
      const memberIds = this.selectedMembers.map(m => m._id)
      this.createGroup({
        groupName: this.groupName.trim(),
        memberIds: memberIds
      })
      this.showNameDialog = false
      this.groupName = ''
      this.selectedMembers = []
      this.searchKeyword = ''
      this.showCreateGroup()
    }
  }
}
</script>

<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'

.create-group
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

  .btn-active
    color: #007aff
    font-weight: 500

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
    padding: 8px 16px

  .selected-section
    background: #fff
    padding: 12px 16px
    margin-top: 8px

    .selected-title
      font-size: 14px
      color: #666
      margin-bottom: 8px

    .selected-list
      display: flex
      flex-wrap: wrap

    .selected-item
      position: relative
      margin-right: 12px
      margin-bottom: 8px
      cursor: pointer

      .check-icon
        position: absolute
        bottom: 0
        right: 0
        width: 18px
        height: 18px
        background: #007aff
        border-radius: 50%
        display: flex
        align-items: center
        justify-content: center
        border: 2px solid #fff

  .friends-section
    background: #fff
    margin-top: 8px

    .section-title
      padding: 8px 16px
      font-size: 14px
      color: #666
      background: #f5f5f5

    .friend-item
      cursor: pointer

    .check-box
      display: flex
      align-items: center
</style>
