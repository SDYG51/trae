<template>
  <view class="submit-page">
    <sc-nav-bar :title="$t('challenge.submitWork')" />

    <scroll-view class="submit-page__scroll" scroll-y>
      <view class="submit-page__section">
        <text class="submit-page__section-title">{{ $t('challenge.selectWork') }}</text>
        <view class="submit-page__work-list">
          <view
            v-for="item in myWorkList"
            :key="item.id"
            class="submit-page__work-item"
            :class="{ 'submit-page__work-item--selected': selectedWorkId === item.id }"
            @tap="selectWork(item)"
          >
            <image class="submit-page__work-cover" :src="item.cover" mode="aspectFill" />
            <view class="submit-page__work-info">
              <text class="submit-page__work-title">{{ item.title }}</text>
              <text class="submit-page__work-date">{{ item.date }}</text>
            </view>
            <view v-if="selectedWorkId === item.id" class="submit-page__work-check">
              <view class="submit-page__work-check-icon"></view>
            </view>
          </view>
        </view>
        <view v-if="!myWorkList.length" class="submit-page__work-empty">
          <sc-empty :text="$t('challenge.noWorks')" />
        </view>
      </view>

      <view class="submit-page__divider">
        <view class="submit-page__divider-line"></view>
        <text class="submit-page__divider-text">{{ $t('challenge.uploadNew') }}</text>
        <view class="submit-page__divider-line"></view>
      </view>

      <view class="submit-page__form">
        <view class="submit-page__field">
          <text class="submit-page__label">{{ $t('challenge.workName') }}<text class="submit-page__required">*</text></text>
          <input
            class="submit-page__input"
            :placeholder="$t('challenge.workName')"
            placeholder-class="submit-page__placeholder"
            :value="form.name"
            @input="onInput('name', $event)"
          />
        </view>

        <view class="submit-page__field">
          <text class="submit-page__label">{{ $t('challenge.workDesc') }}</text>
          <textarea
            class="submit-page__textarea"
            :placeholder="$t('challenge.workDesc')"
            placeholder-class="submit-page__placeholder"
            :value="form.description"
            :maxlength="500"
            auto-height
            @input="onInput('description', $event)"
          />
        </view>

        <view class="submit-page__field">
          <text class="submit-page__label">{{ $t('challenge.uploadImage') }}</text>
          <view class="submit-page__upload-area" @tap="chooseFile">
            <view v-if="!form.fileUrl" class="submit-page__upload-placeholder">
              <view class="submit-page__upload-icon"></view>
              <text class="submit-page__upload-text">{{ $t('common.upload') }}</text>
            </view>
            <view v-else class="submit-page__file-info">
              <image v-if="form.fileType === 'image'" class="submit-page__file-preview" :src="form.fileUrl" mode="aspectFill" />
              <view v-else class="submit-page__file-icon-wrap">
                <view class="submit-page__file-icon"></view>
              </view>
              <view class="submit-page__file-detail">
                <text class="submit-page__file-name">{{ form.fileName }}</text>
                <text class="submit-page__file-size">{{ form.fileSize }}</text>
              </view>
              <view class="submit-page__file-remove" @tap.stop="removeFile">
                <view class="submit-page__file-remove-icon"></view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="submit-page__notice">
        <view class="submit-page__notice-header">
          <view class="submit-page__notice-icon"></view>
          <text class="submit-page__notice-title">{{ $t('challenge.submitNotice') }}</text>
        </view>
        <text class="submit-page__notice-content">{{ $t('challenge.noticeContent') }}</text>
      </view>

      <view class="submit-page__submit-wrap">
        <view class="submit-page__submit" :class="{ 'submit-page__submit--disabled': submitting }" @tap="handleSubmit">
          <text class="submit-page__submit-text">{{ $t('common.submit') }}</text>
        </view>
      </view>

      <view class="submit-page__bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { submitWork } from '@/api/challenge'

const { t } = useI18n()

const challengeId = ref('')
const selectedWorkId = ref('')
const submitting = ref(false)

const form = ref({
  name: '',
  description: '',
  fileUrl: '',
  filePath: '',
  fileName: '',
  fileSize: '',
  fileType: ''
})

const mockMyWorks = [
  { id: 1, cover: '/static/mock/work1.png', title: '星际穿梭者概念图', date: '2026-05-20' },
  { id: 2, cover: '/static/mock/work2.png', title: '银河猎鹰设计稿', date: '2026-05-18' },
  { id: 3, cover: '/static/mock/work3.png', title: '深空探索号渲染图', date: '2026-05-15' }
]

const myWorkList = ref([])

const loadMyWorks = async () => {
  try {
    myWorkList.value = []
  } catch (e) {
    myWorkList.value = mockMyWorks
  }
  if (!myWorkList.value.length) {
    myWorkList.value = mockMyWorks
  }
}

const selectWork = (item) => {
  if (selectedWorkId.value === item.id) {
    selectedWorkId.value = ''
    form.value.name = ''
  } else {
    selectedWorkId.value = item.id
    form.value.name = item.title
  }
}

const onInput = (field, e) => {
  form.value[field] = e.detail.value
}

const chooseFile = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    mediaType: ['image'],
    success: (res) => {
      const file = res.tempFiles[0]
      form.value.fileUrl = file.path
      form.value.filePath = file.path
      form.value.fileName = file.path.split('/').pop()
      form.value.fileSize = formatFileSize(file.size)
      form.value.fileType = 'image'
    }
  })
}

const formatFileSize = (bytes) => {
  if (!bytes) return '0B'
  const units = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let size = bytes
  while (size >= 1024 && i < units.length - 1) {
    size /= 1024
    i++
  }
  return size.toFixed(1) + units[i]
}

const removeFile = () => {
  form.value.fileUrl = ''
  form.value.filePath = ''
  form.value.fileName = ''
  form.value.fileSize = ''
  form.value.fileType = ''
}

const validate = () => {
  if (!selectedWorkId.value && !form.value.name.trim()) {
    uni.showToast({ title: t('challenge.workName'), icon: 'none' })
    return false
  }
  return true
}

const handleSubmit = async () => {
  if (submitting.value) return
  if (!validate()) return

  submitting.value = true
  try {
    const data = {
      challengeId: challengeId.value,
      workId: selectedWorkId.value || undefined,
      name: form.value.name,
      description: form.value.description,
      filePath: form.value.filePath
    }
    await submitWork(challengeId.value, data)
    uni.showToast({ title: t('challenge.submitSuccess'), icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (e) {
    uni.showToast({ title: t('common.fail'), icon: 'none' })
  } finally {
    submitting.value = false
  }
}

const init = () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  challengeId.value = currentPage.options?.id || currentPage.$page?.options?.id || ''
  loadMyWorks()
}

init()
</script>

<style lang="scss" scoped>
.submit-page {
  min-height: 100vh;
  background: #0a0e27;

  &__scroll {
    height: calc(100vh - var(--window-top));
  }

  &__section {
    padding: 24rpx;

    &-title {
      font-size: 30rpx;
      color: #ffffff;
      font-weight: 600;
      display: block;
      margin-bottom: 20rpx;
    }
  }

  &__work-list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }

  &__work-item {
    display: flex;
    align-items: center;
    padding: 20rpx;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);

    &--selected {
      border-color: rgba(0, 212, 255, 0.4);
      background: rgba(0, 212, 255, 0.08);
    }
  }

  &__work-cover {
    width: 100rpx;
    height: 100rpx;
    border-radius: 16rpx;
    margin-right: 20rpx;
    flex-shrink: 0;
  }

  &__work-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8rpx;
  }

  &__work-title {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__work-date {
    font-size: 22rpx;
    color: #8b8fa3;
  }

  &__work-check {
    width: 44rpx;
    height: 44rpx;
    border-radius: 50%;
    background: #00d4ff;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__work-check-icon {
    width: 20rpx;
    height: 12rpx;
    border-left: 4rpx solid #ffffff;
    border-bottom: 4rpx solid #ffffff;
    transform: rotate(-45deg);
    margin-top: -4rpx;
  }

  &__work-empty {
    padding: 60rpx 0;
  }

  &__divider {
    display: flex;
    align-items: center;
    padding: 0 24rpx;
    gap: 20rpx;

    &-line {
      flex: 1;
      height: 2rpx;
      background: rgba(255, 255, 255, 0.06);
    }

    &-text {
      font-size: 24rpx;
      color: #5a5e72;
      white-space: nowrap;
    }
  }

  &__form {
    padding: 24rpx;
  }

  &__field {
    margin-bottom: 32rpx;
  }

  &__label {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
    display: block;
    margin-bottom: 16rpx;
  }

  &__required {
    color: #ff5252;
    margin-left: 4rpx;
  }

  &__input {
    height: 80rpx;
    background: #161b4a;
    border-radius: 16rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);
    padding: 0 24rpx;
    font-size: 28rpx;
    color: #ffffff;
  }

  &__textarea {
    width: 100%;
    min-height: 200rpx;
    background: #161b4a;
    border-radius: 16rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);
    padding: 24rpx;
    font-size: 28rpx;
    color: #ffffff;
    box-sizing: border-box;
  }

  &__placeholder {
    color: #5a5e72;
    font-size: 28rpx;
  }

  &__upload-area {
    width: 100%;
    min-height: 200rpx;
    background: #161b4a;
    border-radius: 16rpx;
    border: 2rpx dashed rgba(0, 212, 255, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    position: relative;
  }

  &__upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16rpx;
  }

  &__upload-icon {
    width: 64rpx;
    height: 64rpx;
    border: 4rpx solid rgba(0, 212, 255, 0.4);
    border-radius: 16rpx;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 28rpx;
      height: 4rpx;
      background: #00d4ff;
      border-radius: 2rpx;
      transform: translate(-50%, -50%);
    }

    &::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 4rpx;
      height: 28rpx;
      background: #00d4ff;
      border-radius: 2rpx;
      transform: translate(-50%, -50%);
    }
  }

  &__upload-text {
    font-size: 24rpx;
    color: #5a5e72;
  }

  &__file-info {
    display: flex;
    align-items: center;
    padding: 20rpx;
    width: 100%;
  }

  &__file-preview {
    width: 120rpx;
    height: 120rpx;
    border-radius: 12rpx;
    margin-right: 20rpx;
    flex-shrink: 0;
  }

  &__file-icon-wrap {
    width: 80rpx;
    height: 80rpx;
    background: rgba(124, 77, 255, 0.15);
    border: 2rpx solid rgba(124, 77, 255, 0.3);
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-right: 20rpx;
    flex-shrink: 0;
  }

  &__file-icon {
    width: 32rpx;
    height: 32rpx;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 20rpx;
      height: 4rpx;
      background: #7c4dff;
      border-radius: 2rpx;
      transform: translate(-50%, -50%);
    }

    &::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 4rpx;
      height: 20rpx;
      background: #7c4dff;
      border-radius: 2rpx;
      transform: translate(-50%, -50%);
    }
  }

  &__file-detail {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6rpx;
  }

  &__file-name {
    font-size: 26rpx;
    color: #ffffff;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__file-size {
    font-size: 22rpx;
    color: #8b8fa3;
  }

  &__file-remove {
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__file-remove-icon {
    width: 24rpx;
    height: 24rpx;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 24rpx;
      height: 4rpx;
      background: #ff5252;
      border-radius: 2rpx;
      transform: translate(-50%, -50%) rotate(45deg);
    }

    &::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 24rpx;
      height: 4rpx;
      background: #ff5252;
      border-radius: 2rpx;
      transform: translate(-50%, -50%) rotate(-45deg);
    }
  }

  &__notice {
    margin: 0 24rpx;
    padding: 28rpx;
    background: rgba(255, 171, 0, 0.06);
    border-radius: 20rpx;
    border: 2rpx solid rgba(255, 171, 0, 0.15);

    &-header {
      display: flex;
      align-items: center;
      gap: 12rpx;
      margin-bottom: 16rpx;
    }

    &-icon {
      width: 28rpx;
      height: 28rpx;
      border: 3rpx solid #ffab00;
      border-radius: 50%;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 4rpx;
        height: 14rpx;
        background: #ffab00;
        border-radius: 2rpx;
        transform: translate(-50%, -60%);
      }
    }

    &-title {
      font-size: 28rpx;
      color: #ffab00;
      font-weight: 600;
    }

    &-content {
      font-size: 24rpx;
      color: #8b8fa3;
      line-height: 40rpx;
      white-space: pre-line;
    }
  }

  &__submit-wrap {
    padding: 32rpx 24rpx;
  }

  &__submit {
    height: 96rpx;
    border-radius: 48rpx;
    background: linear-gradient(135deg, #00d4ff, #7c4dff);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8rpx 32rpx rgba(0, 212, 255, 0.3);

    &:active {
      transform: scale(0.97);
    }

    &--disabled {
      opacity: 0.6;
      pointer-events: none;
    }

    &-text {
      font-size: 32rpx;
      color: #ffffff;
      font-weight: 700;
    }
  }

  &__bottom-space {
    height: 48rpx;
  }
}
</style>
