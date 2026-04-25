<template>
  <div class="album-page">
    <mu-appbar title="我的相册"
               :zDepth="0">
      <mu-icon-button icon="arrow_back"
                      slot="left"
                      @click="goBack" />
      <mu-icon-button icon="add_photo_alternate"
                      slot="right"
                      @click="triggerUpload" />
    </mu-appbar>
    
    <div class="album-content">
      <div v-if="album.length === 0" class="empty-album">
        <mu-icon value="photo_album" :size="64" color="#ccc" />
        <p>暂无照片，点击右上角添加</p>
      </div>
      
      <div v-else class="photo-grid">
        <div v-for="photo in album"
             :key="photo.id"
             class="photo-item"
             @click="showPhotoDetail(photo)">
          <img :src="photo.dataUrl" :alt="photo.name" />
          <div class="photo-overlay">
            <mu-icon-button icon="delete"
                            @click.stop="deletePhoto(photo.id)"
                            color="#fff" />
          </div>
          <div class="photo-time">{{ formatTime(photo.timestamp) }}</div>
        </div>
      </div>
    </div>
    
    <input type="file"
           ref="fileInput"
           accept="image/*"
           style="display: none"
           @change="handleFileSelect" />
    
    <mu-dialog :open="showDetail"
               :overlay-close="true"
               @close="showDetail = false"
               width="90%"
               max-height="90%">
      <div class="photo-detail" v-if="selectedPhoto">
        <img :src="selectedPhoto.dataUrl" :alt="selectedPhoto.name" />
        <div class="photo-detail-info">
          <p>{{ selectedPhoto.name }}</p>
          <p class="time">{{ formatTime(selectedPhoto.timestamp) }}</p>
        </div>
      </div>
    </mu-dialog>
  </div>
</template>

<script>
import { mapState, mapMutations } from 'vuex'

export default {
  name: 'Album',
  data() {
    return {
      showDetail: false,
      selectedPhoto: null
    }
  },
  computed: {
    ...mapState(['album'])
  },
  methods: {
    ...mapMutations(['addAlbumPhoto', 'removeAlbumPhoto']),
    goBack() {
      this.$router.push('/message')
    },
    triggerUpload() {
      this.$refs.fileInput.click()
    },
    handleFileSelect(event) {
      const files = event.target.files
      if (files && files.length > 0) {
        const file = files[0]
        if (file.type.startsWith('image/')) {
          const reader = new FileReader()
          reader.onload = (e) => {
            this.addAlbumPhoto({
              dataUrl: e.target.result,
              name: file.name
            })
          }
          reader.readAsDataURL(file)
        }
      }
      event.target.value = ''
    },
    deletePhoto(id) {
      if (confirm('确定要删除这张照片吗？')) {
        this.removeAlbumPhoto({ id })
      }
    },
    showPhotoDetail(photo) {
      this.selectedPhoto = photo
      this.showDetail = true
    },
    formatTime(timestamp) {
      const date = new Date(timestamp)
      const year = date.getFullYear()
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      const hours = date.getHours().toString().padStart(2, '0')
      const minutes = date.getMinutes().toString().padStart(2, '0')
      return `${year}/${month}/${day} ${hours}:${minutes}`
    }
  }
}
</script>

<style lang="stylus" scoped>
@import '../../common/stylus/mixin.styl'

.album-page
  position: absolute
  top: 0
  left: 0
  width: 100%
  min-height: 100vh
  background: color-g
  z-index: 999

  .mu-appbar
    position: fixed
    top: 0
    left: 0
    width: 100%
    background: color-w
    color: color-b
    z-index: 100

  .album-content
    padding-top: 60px
    padding-bottom: 20px

  .empty-album
    display: flex
    flex-direction: column
    align-items: center
    justify-content: center
    padding-top: 100px
    color: #999

    p
      margin-top: 16px

  .photo-grid
    display: grid
    grid-template-columns: repeat(3, 1fr)
    gap: 4px
    padding: 4px

  .photo-item
    position: relative
    aspect-ratio: 1
    overflow: hidden
    cursor: pointer
    background: #eee

    img
      width: 100%
      height: 100%
      object-fit: cover
      transition: transform 0.3s ease

    &:hover img
      transform: scale(1.05)

    .photo-overlay
      position: absolute
      top: 0
      left: 0
      right: 0
      bottom: 0
      background: rgba(0, 0, 0, 0.3)
      display: flex
      align-items: center
      justify-content: center
      opacity: 0
      transition: opacity 0.3s ease

    &:hover .photo-overlay
      opacity: 1

    .photo-time
      position: absolute
      bottom: 4px
      right: 4px
      font-size: 10px
      color: #fff
      background: rgba(0, 0, 0, 0.5)
      padding: 2px 6px
      border-radius: 4px

  .photo-detail
    text-align: center

    img
      max-width: 100%
      max-height: 60vh
      object-fit: contain

    .photo-detail-info
      padding: 16px

      .time
        color: #999
        font-size: 14px
        margin-top: 8px
</style>
