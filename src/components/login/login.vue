<template>
  <div class="login-container">
    <mu-appbar title="MiniQQ 登录" :zDepth="0">
    </mu-appbar>

    <div class="content">
      <div class="logo-section">
        <mu-avatar :size="80" icon="chat" color="#fff" backgroundColor="#007aff" />
        <h1 class="app-title">MiniQQ</h1>
      </div>

      <div class="tab-buttons">
        <mu-flat-button
          :class="{ 'tab-active': activeTab === 0 }"
          label="登录"
          @click="activeTab = 0"
          fullWidth
        />
        <mu-flat-button
          :class="{ 'tab-active': activeTab === 1 }"
          label="注册"
          @click="activeTab = 1"
          fullWidth
        />
      </div>

      <div class="form-section">
        <div v-show="activeTab === 0" class="login-form">
          <mu-text-field
            hintText="请输入账号"
            v-model="loginAccount"
            fullWidth
            labelText="账号"
          >
            <mu-icon value="person" slot="prefix" color="#999" />
          </mu-text-field>

          <mu-text-field
            hintText="请输入密码"
            v-model="loginPassword"
            type="password"
            fullWidth
            labelText="密码"
            @keyup.enter.native="handleLogin"
          >
            <mu-icon value="lock" slot="prefix" color="#999" />
          </mu-text-field>

          <mu-raised-button
            label="登录"
            @click="handleLogin"
            fullWidth
            primary
            :disabled="loginLoading"
            style="margin-top: 24px"
          >
            <mu-circular-progress v-if="loginLoading" :size="24" slot="icon" />
          </mu-raised-button>

          <div class="quick-login">
            <p class="tip">快捷登录账号：</p>
            <div class="quick-buttons">
              <mu-flat-button label="张小凡 (1/1)" @click="quickLogin('1', '1')" />
              <mu-flat-button label="李明 (2/2)" @click="quickLogin('2', '2')" />
            </div>
            <div class="quick-buttons">
              <mu-flat-button label="王芳 (3/3)" @click="quickLogin('3', '3')" />
              <mu-flat-button label="陈静 (4/4)" @click="quickLogin('4', '4')" />
            </div>
          </div>
        </div>

        <div v-show="activeTab === 1" class="register-form">
          <mu-text-field
            hintText="请输入账号"
            v-model="registerAccount"
            fullWidth
            labelText="账号"
          >
            <mu-icon value="person_add" slot="prefix" color="#999" />
          </mu-text-field>

          <mu-text-field
            hintText="请输入密码"
            v-model="registerPassword"
            type="password"
            fullWidth
            labelText="密码"
          >
            <mu-icon value="lock" slot="prefix" color="#999" />
          </mu-text-field>

          <mu-text-field
            hintText="请再次输入密码"
            v-model="registerConfirmPassword"
            type="password"
            fullWidth
            labelText="确认密码"
          >
            <mu-icon value="lock" slot="prefix" color="#999" />
          </mu-text-field>

          <mu-text-field
            hintText="请输入昵称"
            v-model="registerName"
            fullWidth
            labelText="昵称"
          >
            <mu-icon value="face" slot="prefix" color="#999" />
          </mu-text-field>

          <mu-raised-button
            label="注册"
            @click="handleRegister"
            fullWidth
            primary
            :disabled="registerLoading"
            style="margin-top: 24px"
          >
            <mu-circular-progress v-if="registerLoading" :size="24" slot="icon" />
          </mu-raised-button>
        </div>
      </div>

      <mu-snackbar :open="showSnackbar" :message="snackbarMessage" @close="showSnackbar = false" :color="snackbarType === 'error' ? 'red' : 'green'">
      </mu-snackbar>
    </div>
  </div>
</template>

<script>
import { mapMutations, mapState } from 'vuex'

export default {
  name: 'login',
  data() {
    return {
      activeTab: 0,
      loginAccount: '',
      loginPassword: '',
      loginLoading: false,
      registerAccount: '',
      registerPassword: '',
      registerConfirmPassword: '',
      registerName: '',
      registerLoading: false,
      showSnackbar: false,
      snackbarMessage: '',
      snackbarType: 'success'
    }
  },
  computed: {
    ...mapState(['isLoggedIn', 'currentUser'])
  },
  watch: {
    isLoggedIn(val) {
      if (val) {
        this.$router.replace('/message')
      }
    }
  },
  methods: {
    ...mapMutations(['login', 'register', 'initUserSession']),
    showMessage(message, type = 'success') {
      this.snackbarMessage = message
      this.snackbarType = type
      this.showSnackbar = true
      setTimeout(() => {
        this.showSnackbar = false
      }, 3000)
    },
    quickLogin(account, password) {
      this.loginAccount = account
      this.loginPassword = password
      this.handleLogin()
    },
    handleLogin() {
      if (!this.loginAccount.trim()) {
        this.showMessage('请输入账号', 'error')
        return
      }
      if (!this.loginPassword.trim()) {
        this.showMessage('请输入密码', 'error')
        return
      }

      this.loginLoading = true
      setTimeout(() => {
        try {
          this.login({ account: this.loginAccount, password: this.loginPassword })
          if (this.$store.state.currentUser) {
            const friendIds = this.$store.state.currentUser.friendIds || []
            friendIds.forEach(friendId => {
              this.$store.commit('loadGlobalMessages', {
                userId: this.$store.state.currentUser._id,
                friendId: friendId
              })
            })
          }
          this.showMessage('登录成功！')
          this.$router.replace('/message')
        } catch (e) {
          this.showMessage(e.message || '登录失败', 'error')
        } finally {
          this.loginLoading = false
        }
      }, 500)
    },
    handleRegister() {
      if (!this.registerAccount.trim()) {
        this.showMessage('请输入账号', 'error')
        return
      }
      if (!this.registerPassword.trim()) {
        this.showMessage('请输入密码', 'error')
        return
      }
      if (this.registerPassword !== this.registerConfirmPassword) {
        this.showMessage('两次密码输入不一致', 'error')
        return
      }
      if (this.registerPassword.length < 1) {
        this.showMessage('密码长度至少1位', 'error')
        return
      }

      this.registerLoading = true
      setTimeout(() => {
        try {
          this.register({
            account: this.registerAccount,
            password: this.registerPassword,
            name: this.registerName || this.registerAccount
          })
          this.showMessage('注册成功！请登录')
          this.activeTab = 0
          this.loginAccount = this.registerAccount
          this.registerAccount = ''
          this.registerPassword = ''
          this.registerConfirmPassword = ''
          this.registerName = ''
        } catch (e) {
          this.showMessage(e.message || '注册失败', 'error')
        } finally {
          this.registerLoading = false
        }
      }, 500)
    }
  }
}
</script>

<style lang="stylus" scoped>
.login-container
  position: fixed
  top: 0
  left: 0
  width: 100vw
  height: 100vh
  background: #f5f5f5

  .mu-appbar
    background: #007aff
    color: #fff

  .content
    position: absolute
    top: 56px
    left: 0
    right: 0
    bottom: 0
    overflow-y: auto
    padding: 16px

  .logo-section
    display: flex
    flex-direction: column
    align-items: center
    padding: 40px 20px 20px

    .app-title
      font-size: 28px
      color: #007aff
      margin-top: 16px
      font-weight: 500

  .tab-buttons
    display: flex
    background: #fff
    border-radius: 8px
    margin-bottom: 16px
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1)

    .mu-button
      margin: 0
      border-radius: 8px
      height: 48px
      color: #666
      font-size: 16px

    .tab-active
      background: #007aff
      color: #fff

  .form-section
    background: #fff
    border-radius: 8px
    padding: 20px
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1)

    .login-form
    .register-form
      padding-top: 16px

  .quick-login
    margin-top: 32px
    padding-top: 16px
    border-top: 1px solid #eee

    .tip
      color: #999
      font-size: 14px
      margin-bottom: 8px

    .quick-buttons
      display: flex
      justify-content: center
      flex-wrap: wrap

      .mu-button
        margin: 4px
        color: #007aff
</style>
