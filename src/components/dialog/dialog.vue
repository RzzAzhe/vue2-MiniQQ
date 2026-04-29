<template>
  <div class="dialog">
    <mu-appbar :title="getTitle()"
               :zDepth="0">
      <mu-icon-button icon="arrow_back"
                      slot="left"
                      @click="showDialog_x" />
      <div class="right-top" slot="right">
        <mu-icon-button icon="videocam" />
        <mu-icon-button icon="call" />
        <mu-icon-button icon="person" @click="showPersonindex_x" />
      </div>
    </mu-appbar>

    <!--对话内容-->
    <div>
      <div class="patch-1"></div>
      <my-dialogue :userData="userData"
                   class="dialogue"
                   @scrollC="scrollC"></my-dialogue>
      <div class="patch-2"></div>
      <!--锚点-->
      <a name="1"
         href="#1"
         ref="end"
         style="height:0;color:rgba(0,0,0,0)">.</a>
    </div>

    <div class="footer"
         ref="footer">
      <div class="top">
        <mu-text-field hintText="输入消息..."
                       v-model="value"
                       @focus="focus"
                       @blur="blur"
                       @keyup.enter.native="sendValue"
                        />

        <mu-icon-button icon="send"
                        @click="sendValue"   />
      </div>
      <div class="bottom">
        <mu-icon-button icon="mic_none" />
        <mu-icon-button icon="photo_size_select_actual" />
        <mu-icon-button icon="tag_faces" 
                        @click="toggleEmojiPanel"
                        :class="{ 'emoji-active': showEmojiPanel }"/>
        <mu-icon-button icon="switch_video" />
        <mu-icon-button icon="cloud_queue" />
        <mu-icon-button icon="photo_camera" />
        <mu-icon-button icon="folder_open" />
      </div>

      <!--表情选择面板-->
      <div class="emoji-panel" v-if="showEmojiPanel">
        <div class="emoji-category">
          <span class="emoji-cat-item"
                v-for="(cat, catIndex) of emojiCategories"
                :key="catIndex"
                :class="{ active: currentCategory === catIndex }"
                @click="currentCategory = catIndex">
            {{cat.name}}
          </span>
        </div>
        <div class="emoji-list">
          <span class="emoji-item"
                v-for="(emoji, emojiIndex) of emojiCategories[currentCategory].emojis"
                :key="emojiIndex"
                @click="insertEmoji(emoji)">
            {{emoji}}
          </span>
        </div>
        <div class="emoji-delete" @click="deleteLastChar">
          <mu-icon value="backspace" />
        </div>
      </div>
    </div>

  </div>
</template>
<script>
import { mapState, mapMutations } from 'vuex'
import myDialogue from './dialogue'

export default {
  name: 'chatDialog',
  components: {
    myDialogue
  },
  data() {
    return {
      value: '',
      timer: {},
      showEmojiPanel: false,
      currentCategory: 0,
      emojiCategories: [
        {
          name: '表情',
          emojis: [
            '😀', '😂', '🤣', '😊', '😄', '😁', '😆', '😅',
            '🤔', '😉', '😍', '🥰', '😘', '😗', '😙', '😚',
            '🙂', '🤗', '😋', '🤤', '😌', '😝', '😛', '🤑',
            '😜', '🤪', '😎', '🤓', '🧐', '😏', '🙃', '😶',
            '🤐', '😯', '😦', '😧', '😮', '😲', '😵', '🤯',
            '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😢',
            '😭', '😓', '😿', '🥺', '😞', '😔', '😟', '😕',
            '🙁', '😣', '😖', '😫', '😩', '🥱', '😤', '😡',
            '😠', '🤬', '😈', '👿', '💀', '☠️', '💩', '👻',
            '👽', '👾', '🤖', '🎃', '😺', '😸', '😹', '😻',
            '😼', '😽', '🙀', '😿', '😾', '🙈', '🙉', '🙊',
            '❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '💔',
            '💯', '💢', '💥', '💫', '💦', '💨', '🕳️', '💣',
            '💬', '🗨️', '🗯️', '💭', '💤', '👋', '🤚', '🖐️',
            '✋', '🖖', '👌', '🤌', '🤏', '✌️', '🤞', '🤟',
            '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️',
            '👍', '👎', '✊', '👊', '🤛', '🤜', '👏', '🙌',
            '👐', '🤲', '🤝', '🙏', '❤️', '🧡', '💛', '💚'
          ]
        },
        {
          name: '动物',
          emojis: [
            '🐶', '🐱', '🐭', '🐹', '🐰', '🦊', '🐻', '🐼',
            '🐨', '🐯', '🦁', '🐮', '🐷', '🐸', '🐵', '🙈',
            '🐔', '🐧', '🐦', '🐤', '🦄', '🐝', '🦋', '🐌',
            '🐞', '🐜', '🦗', '🕷️', '🦂', '🐢', '🐍', '🦎',
            '🦖', '🦕', '🐙', '🦑', '🦐', '🦞', '🦀', '🐡',
            '🐠', '🐟', '🐬', '🐳', '🐋', '🦈', '🐊', '🐅',
            '🐆', '🦓', '🦍', '🦧', '🐘', '🦛', '🦏', '🐪',
            '🐫', '🦒', '🦘', '🐃', '🐂', '🐄', '🐎', '🐖',
            '🐏', '🐑', '🦙', '🐐', '🦌', '🐕', '🐩', '🦮',
            '🐈', '🐓', '🦃', '🦅', '🦆', '🦢', '🦉', '🦩',
            '🦚', '🦜', '🐇', '🐁', '🐀', '🐿️', '🦔', '🐾',
            '🐉', '🐲', '🌵', '🎄', '🌲', '🌳', '🌴', '🌱',
            '🌿', '☘️', '🍀', '🍁', '🍂', '🍃', '🍄', '🌾'
          ]
        },
        {
          name: '食物',
          emojis: [
            '🍎', '🍐', '🍊', '🍋', '🍌', '🍉', '🍇', '🍓',
            '🍈', '🍒', '🍑', '🥭', '🍍', '🥥', '🥝', '🍅',
            '🍆', '🥑', '🥦', '🥬', '🥒', '🌶️', '🌽', '🥕',
            '🧄', '🧅', '🥔', '🍠', '🥐', '🥯', '🍞', '🥖',
            '🥨', '🧀', '🥚', '🍳', '🧈', '🥞', '🧇', '🥓',
            '🥩', '🍗', '🍖', '🦴', '🌭', '🍔', '🍟', '🍕',
            '🥪', '🥙', '🧆', '🌮', '🌯', '🥗', '🥘', '🍝',
            '🍜', '🍲', '🍛', '🍣', '🍱', '🥟', '🦪', '🍤',
            '🍙', '🍚', '🍘', '🍥', '🥠', '🥮', '🍢', '🍡',
            '🍧', '🍨', '🍦', '🥧', '🧁', '🍰', '🎂', '🍮',
            '🍭', '🍬', '🍫', '🍿', '🍩', '🍪', '🌰', '🥜',
            '🍯', '🍼', '🥛', '☕', '🍵', '🧃', '🥤', '🍶',
            '🍺', '🍻', '🥂', '🍷', '🥃', '🍸', '🍹', '🧉'
          ]
        },
        {
          name: '活动',
          emojis: [
            '⚽', '🏀', '🏈', '⚾', '🥎', '🎾', '🏐', '🏉',
            '🥏', '🎱', '🪀', '🏓', '🏸', '🏒', '🏑', '🥍',
            '🏏', '⛳', '🪁', '🎣', '🤿', '🎽', '🎿', '🛷',
            '🥌', '🎯', '🎮', '🎰', '🎲', '🧩', '🎭', '🎨',
            '🎬', '🎤', '🎧', '🎼', '🎹', '🥁', '🎷', '🎺',
            '🎸', '🪕', '🎻', '🎲', '🎯', '🎳', '🎮', '🎰',
            '🎭', '🎨', '🎬', '🎤', '🎧', '🎼', '🎹', '🥁',
            '🎷', '🎺', '🎸', '🪕', '🎻', '💃', '🕺', '👯',
            '🕴️', '🎪', '🎫', '🎖️', '🏆', '🥇', '🥈', '🥉',
            '🏅', '🎽', '🎿', '🛷', '🥌', '🎯', '🎮', '🎰',
            '🎲', '🧩', '🎭', '🎨', '🎬', '🎤', '🎧', '🎼',
            '🎹', '🥁', '🎷', '🎺', '🎸', '🪕', '🎻', '💃'
          ]
        },
        {
          name: '物品',
          emojis: [
            '⌚', '📱', '💻', '⌨️', '🖥️', '🖨️', '🖱️', '🕹️',
            '🗜️', '💽', '💾', '💿', '📀', '📼', '📷', '📸',
            '📹', '🎥', '📽️', '🎞️', '📞', '☎️', '📟', '📠',
            '📺', '📻', '🎙️', '🎚️', '🎛️', '🧭', '⏱️', '⏲️',
            '⏰', '⌛', '⏳', '📡', '🔋', '🔌', '💡', '🔦',
            '🕯️', '🧯', '🛢️', '💸', '💵', '💴', '💶', '💷',
            '💰', '💳', '💎', '⚖️', '🧰', '🔧', '🔨', '⚒️',
            '🛠️', '⛏️', '🪓', '🔩', '⚙️', '🧱', '⛓️', '🧲',
            '🔫', '💣', '🪓', '🔪', '🗡️', '⚔️', '🛡️', '🚬',
            '⚰️', '⚱️', '🏺', '🔮', '📿', '💈', '⚗️', '🔭',
            '🔬', '🕳️', '🩹', '🩺', '💊', '💉', '🌡️', '🚪',
            '🛏️', '🛋️', '🪑', '🚽', '🚿', '🛁', '🧹', '🧺',
            '🧻', '🚰', '🚿', '🛁', '🧹', '🧺', '🧻', '🚰'
          ]
        }
      ]
    }
  },
  computed: {
    ...mapState({
      self: state => state.data.self,
      headerTitle: 'headerTitle',
      drafts: 'drafts',
      activeId: 'activeId',
      activeGroupId: 'activeGroupId',
      groups: 'groups',
      currentUser: 'currentUser'
    }),
    isGroupChat() {
      return this.activeGroupId > 0
    },
    userData() {
      if (this.isGroupChat) {
        const group = this.groups.find(g => g._id === this.activeGroupId)
        return {
          self: this.self,
          group: group,
          isGroup: true
        }
      }
      return {
        self: this.self,
        friend: this.$store.getters.friend,
        isGroup: false
      }
    }
  },
  watch: {
    '$store.state.activeId': {
      immediate: true,
      handler(newId) {
        if (newId > 0 && this.drafts[newId]) {
          this.value = this.drafts[newId]
        } else if (this.activeGroupId <= 0) {
          this.value = ''
        }
      }
    },
    '$store.state.activeGroupId': {
      immediate: true,
      handler(newGroupId) {
        if (newGroupId > 0 && this.drafts[newGroupId]) {
          this.value = this.drafts[newGroupId]
        } else if (newGroupId > 0) {
          this.value = ''
        }
      }
    }
  },
  methods: {
    ...mapMutations(['showDialog', 'getActiveId', 'getActiveGroupId', 'showPersonindex', 'saveDraft', 'sendGlobalMessage']),
    getTitle() {
      if (this.isGroupChat) {
        const group = this.groups.find(g => g._id === this.activeGroupId)
        return group ? group.name : '群聊'
      }
      return this.userData.friend ? this.userData.friend.name : '聊天'
    },
    showDialog_x() {
      if (this.isGroupChat) {
        this.saveDraft({ _id: this.activeGroupId, content: this.value })
        this.getActiveGroupId({ activeGroupId: 0 })
      } else if (this.userData.friend && this.userData.friend._id) {
        this.saveDraft({ _id: this.userData.friend._id, content: this.value })
        this.getActiveId({ activeId: 0 })
      }
      this.showDialog()
      this.$router.push('/message')
    },
    showPersonindex_x() {
      if (this.isGroupChat) {
        this.saveDraft({ _id: this.activeGroupId, content: this.value })
      } else if (this.userData.friend && this.userData.friend._id) {
        this.saveDraft({ _id: this.userData.friend._id, content: this.value })
      }
      this.showDialog()
      this.showPersonindex()
      this.$router.push('/message')
    },
    sendValue() {
      if (this.value.length) {
        if (this.isGroupChat) {
          this.$store.dispatch('sendGroupValue', {
            _id: this.activeGroupId,
            message: this.value
          })
          this.saveDraft({ _id: this.activeGroupId, content: '' })
        } else {
          this.sendGlobalMessage({
            senderId: this.currentUser._id,
            receiverId: this.userData.friend._id,
            message: this.value
          })
          this.saveDraft({ _id: this.userData.friend._id, content: '' })
        }
      } else {
        console.log('不能为空')
      }
      this.value = ''
      this.showEmojiPanel = false
    },
    // 监听子组件事件
    scrollC() {
      // 取巧的方法，每次组件更新后模拟点击，破坏性的修改哈希值，但是简便（此处可以修改为正常控制滚动条）
      this.$refs.end.click()
    },
    // 输入框获得焦点时触发
    focus() {
      this.showEmojiPanel = false
      this.timer.T = setInterval(() => {
        // 完美解决输入框被软键盘遮挡
        this.$refs.footer.scrollIntoView(false)
      }, 200)
    },
    blur() {
      // 输入框失去焦点时清除定时器
      clearInterval(this.timer.T)
    },
    // 切换表情面板显示
    toggleEmojiPanel() {
      this.showEmojiPanel = !this.showEmojiPanel
    },
    // 插入表情
    insertEmoji(emoji) {
      this.value += emoji
    },
    // 删除最后一个字符
    deleteLastChar() {
      if (this.value.length > 0) {
        const text = this.value
        const lastChar = text[text.length - 1]
        // 判断是否是emoji（emoji的长度可能为2）
        const code = lastChar.charCodeAt(0)
        if (code >= 0xd800 && code <= 0xdbff) {
          // 是emoji代理对，删除两个字符
          this.value = text.slice(0, -2)
        } else {
          this.value = text.slice(0, -1)
        }
      }
    }
  }
}
</script>
<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'

.dialog
  z-index: 999
  top: 0
  left: 0
  width: 100vw
  height: 100vh
  background: color-g
  .patch-1
    height: 60px
  .patch-2
    height: 90px
    background: color-g
  .mu-appbar
    position: fixed
    top: 0
    left: 0
    width: 100%
    background: color-w
    color: color-b
  .dialogue
    width: 100%
  .footer
    position: fixed
    bottom: 0
    left: 0
    width: 100%
    text-align: center
    background: color-w
    z-index: 100
    .top
      display: flex
      justify-content: center
      padding: 0 10px
      .mu-icon-button
        display: inline-block
        margin-left: 18px
        vertical-align: top
    .bottom
      margin-top: -14px
      color: rgba(0,0,0,.3)
      .emoji-active
        color: #007aff

  // 表情面板样式
  .emoji-panel
    background: #f5f5f5
    border-top: 1px solid #e0e0e0
    max-height: 200px
    display: flex
    flex-direction: column
    .emoji-category
      display: flex
      padding: 8px 0
      border-bottom: 1px solid #e0e0e0
      overflow-x: auto
      .emoji-cat-item
        flex-shrink: 0
        padding: 4px 12px
        font-size: 12px
        color: #666
        cursor: pointer
        border-radius: 4px
        margin: 0 4px
        &.active
          background: #007aff
          color: #fff
    .emoji-list
      flex: 1
      overflow-y: auto
      padding: 8px
      display: flex
      flex-wrap: wrap
      .emoji-item
        width: 12.5%
        padding: 6px 0
        text-align: center
        font-size: 22px
        cursor: pointer
        border-radius: 4px
        &:hover
          background: #e0e0e0
    .emoji-delete
      position: absolute
      right: 10px
      top: 8px
      padding: 4px 8px
      cursor: pointer
      color: #666
      &:hover
        color: #007aff
</style>
