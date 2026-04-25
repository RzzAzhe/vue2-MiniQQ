<template>
  <div class="show-groups">
    <mu-appbar title="群聊"
               :zDepth="0">
      <mu-icon-button icon="arrow_back"
                      slot="left"
                      @click="handleBack" />
    </mu-appbar>

    <div class="content">
      <mu-list v-if="groups && groups.length > 0">
        <div v-for="item of groups"
             :key="item._id"
             class="group-item"
             @click="handleGroupClick(item)">
          <mu-list-item :title="item.name"
                        :describeLine="1"
                        :disableRipple="true"
                        class="list-item">
            <mu-avatar :src="item.avatar"
                       slot="leftAvatar" />
            <span slot="describe">
              <span style="color: rgba(0, 0, 0, .5)">{{getGroupMembers(item)}}</span>
            </span>
            <mu-icon value="chevron_right"
                     color="#ccc"
                     slot="right" />
          </mu-list-item>
          <mu-divider inset/>
        </div>
      </mu-list>
      <div v-else class="empty-groups">
        <p>暂无群聊</p>
        <p class="tip">点击消息页右上角的+号创建群聊</p>
      </div>
    </div>
  </div>
</template>

<script>
import { mapState, mapMutations, mapGetters } from 'vuex'

export default {
  name: 'showGroups',
  computed: {
    ...mapState({
      groups: 'groups',
      groupMessageList: 'groupMessageList'
    }),
    ...mapGetters(['group'])
  },
  methods: {
    ...mapMutations(['showGroups', 'showDialog', 'getActiveGroupId', 'markGroupAsRead', 'getActiveId']),
    getGroupMembers(item) {
      if (!item.members || item.members.length === 0) {
        return '暂无成员'
      }
      return item.members.map(m => m.name).join('、')
    },
    handleGroupClick(item) {
      this.getActiveGroupId({ activeGroupId: item._id })
      this.markGroupAsRead({ _id: item._id })
      this.showGroups()
    },
    handleBack() {
      this.showGroups()
    }
  }
}
</script>

<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'

.show-groups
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

  .mu-list
    background: #fff
    margin-top: 8px

  .group-item
    cursor: pointer
    background: #fff

  .list-item
    height: 70px

  .empty-groups
    display: flex
    flex-direction: column
    justify-content: center
    align-items: center
    padding: 60px 20px
    color: #999

    .tip
      font-size: 14px
      margin-top: 8px
</style>
