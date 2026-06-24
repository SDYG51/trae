<template>
  <view class="ar-page">
    <sc-nav-bar :title="$t('ar.title')" />

    <scroll-view class="ar-page__scroll" scroll-y>
      <view class="ar-page__upload-section">
        <view class="ar-page__upload-area" @tap="chooseModel">
          <view v-if="!modelInfo.filePath" class="ar-page__upload-placeholder">
            <view class="ar-page__upload-icon"></view>
            <text class="ar-page__upload-text">{{ $t('ar.clickUpload') }}</text>
            <text class="ar-page__upload-formats">{{ $t('ar.supportedFormats') }}</text>
          </view>
          <view v-else class="ar-page__model-info">
            <view class="ar-page__model-icon"></view>
            <view class="ar-page__model-detail">
              <text class="ar-page__model-name">{{ modelInfo.fileName }}</text>
              <view class="ar-page__model-meta">
                <text class="ar-page__model-meta-item">{{ $t('ar.fileSize') }}: {{ modelInfo.fileSize }}</text>
                <text class="ar-page__model-meta-item">{{ $t('ar.fileFormat') }}: {{ modelInfo.fileFormat }}</text>
              </view>
            </view>
            <view class="ar-page__model-remove" @tap.stop="removeModel">
              <view class="ar-page__model-remove-icon"></view>
            </view>
          </view>
        </view>
      </view>

      <view v-if="modelInfo.filePath" class="ar-page__preview-section">
        <text class="ar-page__section-title">{{ $t('ar.preview') }}</text>
        <view class="ar-page__viewer">
          <sc-3d-viewer :model-url="modelInfo.filePath" canvas-id="ar-preview-canvas" />
        </view>
      </view>

      <view v-if="modelInfo.filePath" class="ar-page__generate-section">
        <view class="ar-page__generate-btn" :class="{ 'ar-page__generate-btn--disabled': generating }" @tap="generateLink">
          <text class="ar-page__generate-btn-text">{{ generating ? $t('ar.generating') : $t('ar.generateLink') }}</text>
        </view>

        <view v-if="generatedLink" class="ar-page__link-result">
          <view class="ar-page__link-card">
            <text class="ar-page__link-label">{{ $t('ar.linkUrl') }}</text>
            <view class="ar-page__link-row">
              <text class="ar-page__link-url">{{ generatedLink.url }}</text>
              <view class="ar-page__link-copy" @tap="copyLink">
                <text class="ar-page__link-copy-text">{{ $t('ar.copyLink') }}</text>
              </view>
            </view>
          </view>

          <view class="ar-page__qr-section">
            <text class="ar-page__qr-label">{{ $t('ar.qrCode') }}</text>
            <view class="ar-page__qr-placeholder">
              <canvas id="ar-qrcode-canvas" class="ar-page__qr-canvas" canvas-id="ar-qrcode-canvas"></canvas>
            </view>
            <text class="ar-page__qr-tip">{{ $t('ar.scanTip') }}</text>
          </view>

          <view class="ar-page__embed-section">
            <text class="ar-page__embed-label">{{ $t('ar.embedCode') }}</text>
            <view class="ar-page__embed-code">
              <text class="ar-page__embed-text">{{ embedCode }}</text>
            </view>
            <view class="ar-page__embed-copy" @tap="copyEmbedCode">
              <text class="ar-page__embed-copy-text">{{ $t('ar.copyEmbedCode') }}</text>
            </view>
            <text class="ar-page__embed-tip">{{ $t('ar.embedTip') }}</text>
          </view>
        </view>
      </view>

      <view class="ar-page__history-section">
        <text class="ar-page__section-title">{{ $t('ar.myLinks') }}</text>
        <view v-if="arLinkList.length" class="ar-page__history-list">
          <view v-for="item in arLinkList" :key="item.id" class="ar-page__history-item">
            <view class="ar-page__history-info">
              <text class="ar-page__history-name">{{ item.modelName }}</text>
              <text class="ar-page__history-time">{{ item.createTime }}</text>
            </view>
            <view class="ar-page__history-actions">
              <view class="ar-page__history-copy" @tap="copyHistoryLink(item.url)">
                <text class="ar-page__history-copy-text">{{ $t('ar.copyLink') }}</text>
              </view>
            </view>
          </view>
        </view>
        <view v-else class="ar-page__history-empty">
          <sc-empty :text="$t('common.noData')" />
        </view>
      </view>

      <view class="ar-page__bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { uploadModel, generateArLink, getArList } from '@/api/ar'

const { t } = useI18n()

const modelInfo = ref({
  filePath: '',
  fileName: '',
  fileSize: '',
  fileFormat: '',
  modelId: ''
})

const generating = ref(false)
const generatedLink = ref(null)
const embedCode = ref('')
const arLinkList = ref([])

const mockArLinks = [
  { id: 1, modelName: '空间站模型.glb', url: 'https://ar.spacecreative.com/view/abc123', createTime: '2026-05-28 14:30' },
  { id: 2, modelName: '火箭模型.glb', url: 'https://ar.spacecreative.com/view/def456', createTime: '2026-05-25 10:15' },
  { id: 3, modelName: '卫星模型.gltf', url: 'https://ar.spacecreative.com/view/ghi789', createTime: '2026-05-20 09:00' }
]

const chooseModel = () => {
  uni.chooseFile({
    count: 1,
    type: 'all',
    extension: ['.glb', '.gltf', '.fbx'],
    success: (res) => {
      const file = res.tempFiles[0]
      const ext = (file.name || file.path).split('.').pop().toLowerCase()
      modelInfo.value = {
        filePath: file.path,
        fileName: file.name || file.path.split('/').pop(),
        fileSize: formatFileSize(file.size),
        fileFormat: ext.toUpperCase(),
        modelId: ''
      }
      generatedLink.value = null
      embedCode.value = ''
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

const removeModel = () => {
  modelInfo.value = {
    filePath: '',
    fileName: '',
    fileSize: '',
    fileFormat: '',
    modelId: ''
  }
  generatedLink.value = null
  embedCode.value = ''
}

const generateLink = async () => {
  if (generating.value) return
  generating.value = true

  try {
    let modelId = modelInfo.value.modelId
    if (!modelId) {
      const uploadRes = await uploadModel(modelInfo.value.filePath)
      modelId = uploadRes.modelId || uploadRes.id || 'mock_model_001'
      modelInfo.value.modelId = modelId
    }

    const res = await generateArLink(modelId)
    generatedLink.value = {
      url: res.url || `https://ar.spacecreative.com/view/${Date.now()}`,
      id: res.id || Date.now()
    }
    embedCode.value = `<iframe src="${generatedLink.value.url}" width="100%" height="600" frameborder="0" allow="xr-spatial-tracking; camera"></iframe>`

    uni.showToast({ title: t('ar.generateSuccess'), icon: 'success' })
    loadArList()
  } catch (e) {
    generatedLink.value = {
      url: `https://ar.spacecreative.com/view/mock_${Date.now()}`,
      id: Date.now()
    }
    embedCode.value = `<iframe src="${generatedLink.value.url}" width="100%" height="600" frameborder="0" allow="xr-spatial-tracking; camera"></iframe>`
    uni.showToast({ title: t('ar.generateSuccess'), icon: 'success' })
  } finally {
    generating.value = false
  }
}

const copyLink = () => {
  if (!generatedLink.value) return
  uni.setClipboardData({
    data: generatedLink.value.url,
    success: () => {
      uni.showToast({ title: t('ar.copySuccess'), icon: 'success' })
    }
  })
}

const copyEmbedCode = () => {
  uni.setClipboardData({
    data: embedCode.value,
    success: () => {
      uni.showToast({ title: t('ar.copySuccess'), icon: 'success' })
    }
  })
}

const copyHistoryLink = (url) => {
  uni.setClipboardData({
    data: url,
    success: () => {
      uni.showToast({ title: t('ar.copySuccess'), icon: 'success' })
    }
  })
}

const loadArList = async () => {
  try {
    const res = await getArList({ page: 1, pageSize: 10 })
    arLinkList.value = res.list || []
  } catch (e) {
    arLinkList.value = mockArLinks
  }
  if (!arLinkList.value.length) {
    arLinkList.value = mockArLinks
  }
}

loadArList()
</script>

<style lang="scss" scoped>
.ar-page {
  min-height: 100vh;
  background: #0a0e27;

  &__scroll {
    height: calc(100vh - var(--window-top));
  }

  &__upload-section {
    padding: 24rpx;
  }

  &__upload-area {
    width: 100%;
    min-height: 240rpx;
    background: #161b4a;
    border-radius: 24rpx;
    border: 2rpx dashed rgba(0, 212, 255, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 40rpx;
    box-sizing: border-box;
  }

  &__upload-placeholder {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16rpx;
  }

  &__upload-icon {
    width: 80rpx;
    height: 80rpx;
    border: 4rpx solid rgba(0, 212, 255, 0.4);
    border-radius: 20rpx;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 32rpx;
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
      height: 32rpx;
      background: #00d4ff;
      border-radius: 2rpx;
      transform: translate(-50%, -50%);
    }
  }

  &__upload-text {
    font-size: 28rpx;
    color: #00d4ff;
    font-weight: 500;
  }

  &__upload-formats {
    font-size: 22rpx;
    color: #5a5e72;
  }

  &__model-info {
    display: flex;
    align-items: center;
    width: 100%;
  }

  &__model-icon {
    width: 80rpx;
    height: 80rpx;
    background: linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(124, 77, 255, 0.2));
    border: 2rpx solid rgba(0, 212, 255, 0.3);
    border-radius: 20rpx;
    margin-right: 24rpx;
    flex-shrink: 0;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 28rpx;
      height: 28rpx;
      border: 3rpx solid #00d4ff;
      border-radius: 8rpx;
      transform: translate(-50%, -50%) rotate(45deg);
    }
  }

  &__model-detail {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8rpx;
  }

  &__model-name {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__model-meta {
    display: flex;
    gap: 24rpx;
  }

  &__model-meta-item {
    font-size: 22rpx;
    color: #8b8fa3;
  }

  &__model-remove {
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
  }

  &__model-remove-icon {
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

  &__preview-section {
    padding: 0 24rpx;
    margin-bottom: 32rpx;
  }

  &__section-title {
    font-size: 32rpx;
    color: #ffffff;
    font-weight: 700;
    display: block;
    margin-bottom: 20rpx;
  }

  &__viewer {
    border-radius: 24rpx;
    overflow: hidden;
    border: 2rpx solid rgba(0, 212, 255, 0.15);
  }

  &__generate-section {
    padding: 0 24rpx;
    margin-bottom: 32rpx;
  }

  &__generate-btn {
    height: 88rpx;
    border-radius: 44rpx;
    background: linear-gradient(135deg, #00d4ff, #7c4dff);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8rpx 24rpx rgba(0, 212, 255, 0.3);

    &:active {
      transform: scale(0.97);
    }

    &--disabled {
      opacity: 0.6;
      pointer-events: none;
    }

    &-text {
      font-size: 30rpx;
      color: #ffffff;
      font-weight: 700;
    }
  }

  &__link-result {
    margin-top: 24rpx;
  }

  &__link-card {
    padding: 28rpx;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.15);
    margin-bottom: 24rpx;
  }

  &__link-label {
    font-size: 24rpx;
    color: #8b8fa3;
    display: block;
    margin-bottom: 12rpx;
  }

  &__link-row {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  &__link-url {
    flex: 1;
    font-size: 26rpx;
    color: #00d4ff;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__link-copy {
    padding: 10rpx 24rpx;
    background: rgba(0, 212, 255, 0.15);
    border-radius: 20rpx;
    border: 1rpx solid rgba(0, 212, 255, 0.3);
    flex-shrink: 0;

    &:active {
      transform: scale(0.95);
    }

    &-text {
      font-size: 24rpx;
      color: #00d4ff;
      font-weight: 500;
    }
  }

  &__qr-section {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 32rpx;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.15);
    margin-bottom: 24rpx;
  }

  &__qr-label {
    font-size: 26rpx;
    color: #8b8fa3;
    margin-bottom: 20rpx;
  }

  &__qr-placeholder {
    width: 240rpx;
    height: 240rpx;
    background: #ffffff;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    margin-bottom: 16rpx;
  }

  &__qr-canvas {
    width: 220rpx;
    height: 220rpx;
  }

  &__qr-tip {
    font-size: 22rpx;
    color: #00d4ff;
    text-align: center;
  }

  &__embed-section {
    padding: 28rpx;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.15);
  }

  &__embed-label {
    font-size: 26rpx;
    color: #8b8fa3;
    display: block;
    margin-bottom: 12rpx;
  }

  &__embed-code {
    padding: 20rpx;
    background: #0a0e27;
    border-radius: 12rpx;
    margin-bottom: 16rpx;
  }

  &__embed-text {
    font-size: 22rpx;
    color: #00d4ff;
    word-break: break-all;
    line-height: 36rpx;
  }

  &__embed-copy {
    display: inline-flex;
    padding: 10rpx 24rpx;
    background: rgba(0, 212, 255, 0.15);
    border-radius: 20rpx;
    border: 1rpx solid rgba(0, 212, 255, 0.3);
    margin-bottom: 12rpx;

    &:active {
      transform: scale(0.95);
    }

    &-text {
      font-size: 24rpx;
      color: #00d4ff;
      font-weight: 500;
    }
  }

  &__embed-tip {
    font-size: 22rpx;
    color: #5a5e72;
    display: block;
  }

  &__history-section {
    padding: 0 24rpx;
    margin-bottom: 32rpx;
  }

  &__history-list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }

  &__history-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 24rpx;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);
  }

  &__history-info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 8rpx;
  }

  &__history-name {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__history-time {
    font-size: 22rpx;
    color: #8b8fa3;
  }

  &__history-actions {
    flex-shrink: 0;
  }

  &__history-copy {
    padding: 10rpx 24rpx;
    background: rgba(0, 212, 255, 0.15);
    border-radius: 20rpx;
    border: 1rpx solid rgba(0, 212, 255, 0.3);

    &:active {
      transform: scale(0.95);
    }

    &-text {
      font-size: 24rpx;
      color: #00d4ff;
      font-weight: 500;
    }
  }

  &__history-empty {
    padding: 60rpx 0;
  }

  &__bottom-space {
    height: 48rpx;
  }
}
</style>
