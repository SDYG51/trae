<template>
  <view class="aigc-page">
    <sc-nav-bar :title="$t('workshop.aigc')" />

    <scroll-view class="aigc-page__scroll" scroll-y>
      <view class="aigc-page__input-section">
        <view class="aigc-page__input-wrap">
          <textarea
            class="aigc-page__textarea"
            v-model="prompt"
            :placeholder="$t('workshop.aigcInputPlaceholder')"
            :maxlength="200"
            auto-height
            :style="{ height: textareaHeight }"
          />
          <text class="aigc-page__char-count">{{ prompt.length }}/200</text>
        </view>
      </view>

      <view class="aigc-page__style-section">
        <text class="aigc-page__section-label">{{ $t('workshop.aigcStyle') }}</text>
        <scroll-view class="aigc-page__style-scroll" scroll-x enhanced :show-scrollbar="false">
          <view class="aigc-page__style-list">
            <view
              v-for="item in styleList"
              :key="item.value"
              class="aigc-page__style-item"
              :class="{ 'aigc-page__style-item--active': selectedStyle === item.value }"
              @tap="selectedStyle = item.value"
            >
              <view class="aigc-page__style-icon" :class="'aigc-page__style-icon--' + item.value">
                <view class="aigc-page__style-icon-inner" :class="'aigc-page__style-icon-inner--' + item.value"></view>
              </view>
              <text class="aigc-page__style-name">{{ item.label }}</text>
            </view>
          </view>
        </scroll-view>
      </view>

      <view class="aigc-page__advanced">
        <view class="aigc-page__advanced-header" @tap="showAdvanced = !showAdvanced">
          <text class="aigc-page__advanced-title">{{ $t('workshop.advancedOptions') }}</text>
          <view class="aigc-page__advanced-arrow" :class="{ 'aigc-page__advanced-arrow--open': showAdvanced }"></view>
        </view>
        <view v-if="showAdvanced" class="aigc-page__advanced-body">
          <view class="aigc-page__option-row">
            <text class="aigc-page__option-label">{{ $t('workshop.sizeOption') }}</text>
            <view class="aigc-page__option-group">
              <view
                v-for="item in sizeOptions"
                :key="item.value"
                class="aigc-page__option-chip"
                :class="{ 'aigc-page__option-chip--active': selectedSize === item.value }"
                @tap="selectedSize = item.value"
              >
                <text class="aigc-page__option-chip-text">{{ item.label }}</text>
              </view>
            </view>
          </view>
          <view class="aigc-page__option-row">
            <text class="aigc-page__option-label">{{ $t('workshop.countOption') }}</text>
            <view class="aigc-page__option-group">
              <view
                v-for="n in 4"
                :key="n"
                class="aigc-page__option-chip"
                :class="{ 'aigc-page__option-chip--active': generateCount === n }"
                @tap="generateCount = n"
              >
                <text class="aigc-page__option-chip-text">{{ n }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="aigc-page__generate-btn" @tap="handleGenerate">
        <view v-if="generating" class="aigc-page__generate-loading">
          <view class="aigc-page__generate-spinner"></view>
        </view>
        <text class="aigc-page__generate-text">{{ generating ? $t('workshop.generating') : $t('workshop.aigcGenerate') }}</text>
      </view>

      <view v-if="resultList.length" class="aigc-page__result-section">
        <view class="aigc-page__section-header">
          <text class="aigc-page__section-title">{{ $t('workshop.generateResult') }}</text>
          <view class="aigc-page__regenerate" @tap="handleGenerate">
            <text class="aigc-page__regenerate-text">{{ $t('workshop.aigcRegenerate') }}</text>
          </view>
        </view>
        <view class="aigc-page__result-grid">
          <view
            v-for="(item, index) in resultList"
            :key="index"
            class="aigc-page__result-item"
          >
            <image class="aigc-page__result-img" :src="item.url" mode="aspectFill" @tap="previewImage(item.url)" />
            <view class="aigc-page__result-actions">
              <view class="aigc-page__result-action" @tap="downloadImage(item.url)">
                <view class="aigc-page__result-action-icon aigc-page__result-action-icon--download"></view>
              </view>
              <view class="aigc-page__result-action" @tap="editWithTemplate(item.url)">
                <view class="aigc-page__result-action-icon aigc-page__result-action-icon--edit"></view>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view class="aigc-page__history-section">
        <text class="aigc-page__section-title">{{ $t('workshop.generateHistory') }}</text>
        <view v-if="historyList.length" class="aigc-page__history-list">
          <view
            v-for="item in historyList"
            :key="item.id"
            class="aigc-page__history-item"
          >
            <image class="aigc-page__history-img" :src="item.cover" mode="aspectFill" @tap="previewImage(item.cover)" />
            <view class="aigc-page__history-info">
              <text class="aigc-page__history-prompt">{{ item.prompt }}</text>
              <view class="aigc-page__history-meta">
                <text class="aigc-page__history-style">{{ item.style }}</text>
                <text class="aigc-page__history-time">{{ item.createTime }}</text>
              </view>
            </view>
          </view>
        </view>
        <sc-empty v-else :text="$t('common.noData')" />
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { generateSketch, getGenerateHistory } from '@/api/aigc'

const { t } = useI18n()

const prompt = ref('')
const selectedStyle = ref('realistic')
const selectedSize = ref('1:1')
const generateCount = ref(1)
const showAdvanced = ref(false)
const generating = ref(false)
const resultList = ref([])
const historyList = ref([])

const textareaHeight = '200rpx'

const styleList = computed(() => [
  { value: 'realistic', label: t('workshop.styleRealistic') },
  { value: 'cartoon', label: t('workshop.styleCartoon') },
  { value: 'tech', label: t('workshop.styleTech') },
  { value: 'ink', label: t('workshop.styleInk') }
])

const sizeOptions = [
  { value: '1:1', label: '1:1' },
  { value: '4:3', label: '4:3' },
  { value: '16:9', label: '16:9' }
]

const loadHistory = async () => {
  try {
    const res = await getGenerateHistory({ page: 1, pageSize: 20 })
    historyList.value = res.list || []
  } catch (e) {
    historyList.value = []
  }
}

loadHistory()

const handleGenerate = async () => {
  if (!prompt.value.trim()) {
    uni.showToast({ title: t('workshop.aigcInputPlaceholder'), icon: 'none' })
    return
  }
  if (generating.value) return

  generating.value = true
  try {
    const res = await generateSketch({
      prompt: prompt.value,
      style: selectedStyle.value,
      size: selectedSize.value,
      count: generateCount.value
    })
    resultList.value = res.images || []
    uni.showToast({ title: t('workshop.generateSuccess'), icon: 'none' })
    loadHistory()
  } catch (e) {
    uni.showToast({ title: t('workshop.generateFail'), icon: 'none' })
  } finally {
    generating.value = false
  }
}

const previewImage = (url) => {
  const urls = resultList.value.length
    ? resultList.value.map(item => item.url)
    : historyList.value.map(item => item.cover)
  uni.previewImage({ current: url, urls })
}

const downloadImage = (url) => {
  uni.downloadFile({
    url,
    success: (res) => {
      if (res.statusCode === 200) {
        uni.saveImageToPhotosAlbum({
          filePath: res.tempFilePath,
          success: () => {
            uni.showToast({ title: t('common.success'), icon: 'none' })
          }
        })
      }
    }
  })
}

const editWithTemplate = (url) => {
  uni.navigateTo({
    url: `/pages/workshop/templates?imageUrl=${encodeURIComponent(url)}`
  })
}
</script>

<style lang="scss" scoped>
.aigc-page {
  min-height: 100vh;
  background: #0a0e27;

  &__scroll {
    height: calc(100vh - var(--window-top));
  }

  &__input-section {
    padding: 24rpx;
  }

  &__input-wrap {
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.15);
    padding: 24rpx;
    position: relative;
  }

  &__textarea {
    width: 100%;
    min-height: 200rpx;
    font-size: 28rpx;
    color: #ffffff;
    line-height: 1.6;
  }

  &__char-count {
    display: block;
    text-align: right;
    font-size: 22rpx;
    color: #5a5e72;
    margin-top: 12rpx;
  }

  &__style-section {
    padding: 0 24rpx;
    margin-bottom: 32rpx;
  }

  &__section-label {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 600;
    display: block;
    margin-bottom: 20rpx;
  }

  &__style-scroll {
    width: 100%;
  }

  &__style-list {
    display: flex;
    gap: 20rpx;
  }

  &__style-item {
    flex-shrink: 0;
    width: 160rpx;
    padding: 24rpx 0;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.08);
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16rpx;
    transition: all 0.3s;

    &--active {
      border-color: #00d4ff;
      background: rgba(0, 212, 255, 0.1);
      box-shadow: 0 0 20rpx rgba(0, 212, 255, 0.2);
    }
  }

  &__style-icon {
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;

    &--realistic {
      background: linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(0, 212, 255, 0.05));
    }
    &--cartoon {
      background: linear-gradient(135deg, rgba(255, 82, 82, 0.2), rgba(255, 82, 82, 0.05));
    }
    &--tech {
      background: linear-gradient(135deg, rgba(124, 77, 255, 0.2), rgba(124, 77, 255, 0.05));
    }
    &--ink {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.03));
    }
  }

  &__style-icon-inner {
    &--realistic {
      width: 28rpx;
      height: 28rpx;
      border-radius: 50%;
      background: linear-gradient(135deg, #00d4ff, #33ddff);
      box-shadow: 0 0 12rpx rgba(0, 212, 255, 0.5);
    }
    &--cartoon {
      width: 28rpx;
      height: 28rpx;
      border-radius: 50%;
      background: linear-gradient(135deg, #ff5252, #ff8a80);
      box-shadow: 0 0 12rpx rgba(255, 82, 82, 0.5);
    }
    &--tech {
      width: 24rpx;
      height: 24rpx;
      border: 4rpx solid #7c4dff;
      border-radius: 6rpx;
      transform: rotate(45deg);
      box-shadow: 0 0 12rpx rgba(124, 77, 255, 0.5);
    }
    &--ink {
      width: 24rpx;
      height: 24rpx;
      border-radius: 50%;
      border: 4rpx solid rgba(255, 255, 255, 0.6);
    }
  }

  &__style-name {
    font-size: 24rpx;
    color: #8b8fa3;
  }

  &__style-item--active &__style-name {
    color: #00d4ff;
  }

  &__advanced {
    margin: 0 24rpx 32rpx;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.08);
    overflow: hidden;

    &-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 28rpx 24rpx;
    }

    &-title {
      font-size: 28rpx;
      color: #ffffff;
      font-weight: 600;
    }

    &-arrow {
      width: 16rpx;
      height: 16rpx;
      border-top: 4rpx solid #8b8fa3;
      border-right: 4rpx solid #8b8fa3;
      transform: rotate(135deg);
      transition: transform 0.3s;

      &--open {
        transform: rotate(-45deg);
      }
    }

    &-body {
      padding: 0 24rpx 28rpx;
      border-top: 2rpx solid rgba(255, 255, 255, 0.06);
      padding-top: 24rpx;
    }
  }

  &__option-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24rpx;

    &:last-child {
      margin-bottom: 0;
    }
  }

  &__option-label {
    font-size: 26rpx;
    color: #8b8fa3;
  }

  &__option-group {
    display: flex;
    gap: 16rpx;
  }

  &__option-chip {
    padding: 10rpx 28rpx;
    border-radius: 28rpx;
    background: rgba(255, 255, 255, 0.06);
    border: 2rpx solid rgba(255, 255, 255, 0.1);

    &--active {
      background: rgba(0, 212, 255, 0.15);
      border-color: #00d4ff;
    }

    &-text {
      font-size: 24rpx;
      color: #8b8fa3;
    }

    &--active &-text {
      color: #00d4ff;
    }
  }

  &__generate-btn {
    margin: 0 24rpx 40rpx;
    height: 96rpx;
    border-radius: 48rpx;
    background: linear-gradient(135deg, #00d4ff, #7c4dff);
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 16rpx;
    box-shadow: 0 8rpx 32rpx rgba(0, 212, 255, 0.3);

    &:active {
      transform: scale(0.97);
    }
  }

  &__generate-loading {
    width: 36rpx;
    height: 36rpx;
  }

  &__generate-spinner {
    width: 36rpx;
    height: 36rpx;
    border: 4rpx solid rgba(255, 255, 255, 0.3);
    border-top-color: #ffffff;
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }

  &__generate-text {
    font-size: 32rpx;
    color: #ffffff;
    font-weight: 600;
  }

  &__result-section {
    padding: 0 24rpx;
    margin-bottom: 40rpx;
  }

  &__section-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 24rpx;
  }

  &__section-title {
    font-size: 30rpx;
    color: #ffffff;
    font-weight: 600;
    display: block;
    margin-bottom: 24rpx;
  }

  &__regenerate {
    padding: 8rpx 24rpx;
    border-radius: 24rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.3);
    background: rgba(0, 212, 255, 0.1);

    &-text {
      font-size: 24rpx;
      color: #00d4ff;
    }
  }

  &__result-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 16rpx;
  }

  &__result-item {
    width: calc(50% - 8rpx);
    border-radius: 16rpx;
    overflow: hidden;
    position: relative;
    background: #161b4a;
  }

  &__result-img {
    width: 100%;
    height: 320rpx;
  }

  &__result-actions {
    display: flex;
    justify-content: flex-end;
    gap: 16rpx;
    padding: 12rpx 16rpx;
  }

  &__result-action {
    width: 56rpx;
    height: 56rpx;
    border-radius: 28rpx;
    background: rgba(255, 255, 255, 0.08);
    display: flex;
    align-items: center;
    justify-content: center;

    &-icon--download {
      width: 20rpx;
      height: 20rpx;
      border: 3rpx solid #8b8fa3;
      border-top: none;
      border-left: none;
      transform: rotate(45deg) translate(-4rpx, -4rpx);
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 0;
        left: -6rpx;
        width: 16rpx;
        height: 3rpx;
        background: #8b8fa3;
        transform: rotate(-45deg);
      }
    }

    &-icon--edit {
      width: 20rpx;
      height: 20rpx;
      position: relative;

      &::before {
        content: '';
        position: absolute;
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        width: 3rpx;
        height: 100%;
        background: #8b8fa3;
      }

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 0;
        transform: translateY(-50%);
        width: 100%;
        height: 3rpx;
        background: #8b8fa3;
      }
    }
  }

  &__history-section {
    padding: 0 24rpx 48rpx;
  }

  &__history-list {
    display: flex;
    flex-direction: column;
    gap: 20rpx;
  }

  &__history-item {
    display: flex;
    background: #161b4a;
    border-radius: 20rpx;
    overflow: hidden;
    border: 2rpx solid rgba(255, 255, 255, 0.06);
  }

  &__history-img {
    width: 180rpx;
    height: 180rpx;
    flex-shrink: 0;
  }

  &__history-info {
    flex: 1;
    padding: 20rpx 24rpx;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  &__history-prompt {
    font-size: 26rpx;
    color: #ffffff;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }

  &__history-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__history-style {
    font-size: 22rpx;
    color: #00d4ff;
    background: rgba(0, 212, 255, 0.1);
    padding: 4rpx 12rpx;
    border-radius: 8rpx;
  }

  &__history-time {
    font-size: 22rpx;
    color: #5a5e72;
  }
}

@keyframes spin {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}
</style>
