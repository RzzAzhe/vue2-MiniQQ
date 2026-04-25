<template>
  <div class="friend">

    <div class="title-1">
      <mu-icon value="assignment_ind" />
      <span class="text">同步手机通讯录！</span>
      <mu-icon-button icon="chevron_right" />
    </div>

    <div class="tab">
      <div class="tabs-container">
        <div class="tab-item" @click="handleAddFriend">
          <mu-icon value="person_add" class="i-1" />
          <span class="tab-title t-1">新朋友</span>
        </div>
        <div class="tab-item" @click="handleShowGroups">
          <mu-icon value="people" class="i-2" />
          <span class="tab-title t-1">群聊</span>
        </div>
        <div class="tab-item">
          <mu-icon value="person" class="i-3" />
          <span class="tab-title t-1">公众号</span>
        </div>
      </div>
    </div>
    <div class="title-2">
      <span style="color: rgba(0, 0, 0, .8)">我的设备</span>
    </div>
    <div class="mac">
      <mu-list-item title="我的电脑"
                    :describeLine="1"
                    :disableRipple="true">
        <mu-avatar icon="folder"
                   slot="leftAvatar"
                   color="#2e2c6b"
                   backgroundColor="#eee"
                   :size="40"
                   :iconSize="20" />
        <span slot="describe">
                    <span style="color: rgba(0, 0, 0, .5)">您是我的命运</span>
        </span>
        <div class="item-right"
             slot="right">
          <span class="time">20:34</span>
        </div>
      </mu-list-item>
    </div>
    <div class="title-3">
      <span style="color: rgba(0, 0, 0, .8)">我的好友</span>
    </div>
  
    <mu-list>
      <!--动态渲染-->
      <div v-for="item of friends" class="item">
        <mu-list-item :title="item.name"
                      @click="showPersonindex(item._id)"
                      :disableRipple="true">
          <mu-avatar :src="item.avatar"
                     slot="leftAvatar" />
          <mu-icon value="chat_bubble"
                   slot="right" />
        </mu-list-item>
        <mu-divider inset/>
      </div>
  
    </mu-list>
  
  </div>
</template>
<script>
import { mapMutations } from 'vuex'

export default {
  name: 'friend',
  computed: {
    // 获取全部好友
    friends() {
      return this.$store.state.data.friends
    }
  },
  methods: {
    ...mapMutations(['showAddFriend', 'showGroups', 'getActiveId', 'showPersonindex']),
    // 点击展示个人主页
    showPersonindex(e) {
      this.getActiveId({ activeId: e })
      this.showPersonindex()
    },
    handleAddFriend() {
      this.showAddFriend()
    },
    handleShowGroups() {
      this.showGroups()
    }
  }
}

</script>
<style lang="stylus"  scoped>
@import '../../common/stylus/mixin.styl'
.friend
  .item
    background color-w
  .title-1
    position:relative
    height: 8vh
    line-height: 8vh
    text-align:center
    .mu-icon
      position: absolute;
      top:50%;
      left: 10%;
      transform:translate(-50%, -50%);
      color: color-b
    .mu-icon-button
      position: absolute;
      top:50%;
      left: 94%;
      transform:translate(-50%, -50%);
      color: color-b
    .text
      display: inline-block
      vertical-align: top
      font-size: 1.2em
  .tab
    height: 12vh
    overflow:hidden
    background: color-w
    .tabs-container
      display: flex
      justify-content: space-around
      align-items: center
      height: 100%
      background: color-w
    .tab-item
      display: flex
      flex-direction: column
      align-items: center
      justify-content: center
      cursor: pointer
      flex: 1
      height: 100%
    .tab-title
      font-size: 12px
      margin-top: 4px
      color: #333
  .title-2
    padding-left:4vw
    height: 6vh
    line-height: 6vh
  .mac
    position:relative
    height: 10vh
    background: color-w
  .title-3
    padding-left:4vw
    height: 4vh
    line-height: 5vh
    
</style>
