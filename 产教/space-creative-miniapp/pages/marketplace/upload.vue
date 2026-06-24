<template>
  <view class="upload-page">
    <sc-nav-bar :title="$t('market.uploadTitle')" />

    <scroll-view class="upload-page__scroll" scroll-y>
      <view class="upload-page__form">
        <view class="upload-page__field">
          <text class="upload-page__label">{{ $t('market.assetName') }}<text class="upload-page__required">*</text></text>
          <input
            class="upload-page__input"
            :placeholder="$t('market.assetNamePlaceholder')"
            placeholder-class="upload-page__placeholder"
            :value="form.name"
            @input="onInput('name', $event)"
          />
        </view>

        <view class="upload-page__field">
          <text class="upload-page__label">{{ $t('market.assetDesc') }}<text class="upload-page__required">*</text></text>
          <textarea
            class="upload-page__textarea"
            :placeholder="$t('market.assetDescPlaceholder')"
            placeholder-class="upload-page__placeholder"
            :value="form.description"
            :maxlength="500"
            auto-height
            @input="onInput('description', $event)"
          />
        </view>

        <view class="upload-page__field">
          <text class="upload-page__label">{{ $t('market.assetCategory') }}<text class="upload-page__required">*</text></text>
          <picker :range="categoryLabels" @change="onCategoryChange">
            <view class="upload-page__picker">
              <text class="upload-page__picker-text" :class="{ 'upload-page__picker-text--placeholder': !form.category }">
                {{ form.category ? categoryLabels[categoryValues.indexOf(form.category)] : $t('market.assetCategory') }}
              </text>
              <view class="upload-page__picker-arrow"></view>
            </view>
          </picker>
        </view>

        <view class="upload-page__field">
          <text class="upload-page__label">{{ $t('market.assetCover') }}<text class="upload-page__required">*</text></text>
          <view class="upload-page__upload-area" @tap="chooseCover">
            <image v-if="form.coverUrl" class="upload-page__cover-preview" :src="form.coverUrl" mode="aspectFill" />
            <view v-else class="upload-page__upload-placeholder">
              <view class="upload-page__upload-icon"></view>
              <text class="upload-page__upload-text">{{ $t('market.assetCover') }}</text>
            </view>
            <view v-if="form.coverUrl" class="upload-page__upload-replace">
              <text class="upload-page__upload-replace-text">更换</text>
            </view>
          </view>
        </view>

        <view class="upload-page__field">
          <text class="upload-page__label">{{ $t('market.assetFiles') }}<text class="upload-page__required">*</text></text>
          <view class="upload-page__upload-area upload-page__upload-area--file" @tap="chooseFile">
            <view v-if="!form.fileName" class="upload-page__upload-placeholder">
              <view class="upload-page__upload-icon upload-page__upload-icon--file"></view>
              <text class="upload-page__upload-text">{{ $t('market.assetFiles') }}</text>
            </view>
            <view v-else class="upload-page__file-info">
              <view class="upload-page__file-icon"></view>
              <view class="upload-page__file-detail">
                <text class="upload-page__file-name">{{ form.fileName }}</text>
                <text class="upload-page__file-size">{{ form.fileSize }}</text>
              </view>
              <view class="upload-page__file-remove" @tap.stop="removeFile">
                <view class="upload-page__file-remove-icon"></view>
              </view>
            </view>
          </view>
        </view>

        <view class="upload-page__field">
          <text class="upload-page__label">{{ $t('market.assetTags') }}</text>
          <view class="upload-page__tags-input-wrap">
            <input
              class="upload-page__tags-input"
              :placeholder="$t('market.assetTagPlaceholder')"
              placeholder-class="upload-page__placeholder"
              :value="tagInput"
              confirm-type="done"
              @input="onTagInput"
              @confirm="addTag"
            />
          </view>
          <view v-if="form.tags.length" class="upload-page__tags-list">
            <view v-for="(tag, index) in form.tags" :key="index" class="upload-page__tag">
              <text class="upload-page__tag-text">{{ tag }}</text>
              <view class="upload-page__tag-remove" @tap="removeTag(index)">
                <view class="upload-page__tag-remove-icon"></view>
              </view>
            </view>
          </view>
        </view>

        <view class="upload-page__field">
          <text class="upload-page__label">{{ $t('market.pricing') }}<text class="upload-page__required">*</text></text>
          <view class="upload-page__pricing-tabs">
            <view
              v-for="tab in pricingTabs"
              :key="tab.value"
              class="upload-page__pricing-tab"
              :class="{ 'upload-page__pricing-tab--active': form.priceMode === tab.value }"
              @tap="switchPricing(tab.value)"
            >
              <text class="upload-page__pricing-tab-text">{{ tab.label }}</text>
            </view>
          </view>

          <view v-if="form.priceMode === 'paid'" class="upload-page__price-input-wrap">
            <text class="upload-page__price-symbol">¥</text>
            <input
              class="upload-page__price-input"
              type="digit"
              :placeholder="$t('market.priceAmountPlaceholder')"
              placeholder-class="upload-page__placeholder"
              :value="form.price"
              @input="onInput('price', $event)"
            />
          </view>

          <view v-if="form.priceMode === 'license'" class="upload-page__license-section">
            <picker :range="licenseLabels" @change="onLicenseChange">
              <view class="upload-page__picker">
                <text class="upload-page__picker-text" :class="{ 'upload-page__picker-text--placeholder': !form.licenseType }">
                  {{ form.licenseType ? licenseLabels[licenseValues.indexOf(form.licenseType)] : $t('market.licenseType') }}
                </text>
                <view class="upload-page__picker-arrow"></view>
              </view>
            </picker>
            <view class="upload-page__price-input-wrap">
              <text class="upload-page__price-symbol">¥</text>
              <input
                class="upload-page__price-input"
                type="digit"
                :placeholder="$t('market.priceAmountPlaceholder')"
                placeholder-class="upload-page__placeholder"
                :value="form.price"
                @input="onInput('price', $event)"
              />
            </view>
          </view>
        </view>
      </view>

      <view v-if="uploadProgress > 0 && uploadProgress < 100" class="upload-page__progress">
        <view class="upload-page__progress-bar">
          <view class="upload-page__progress-fill" :style="{ width: uploadProgress + '%' }"></view>
        </view>
        <text class="upload-page__progress-text">{{ uploadProgress }}%</text>
      </view>

      <view class="upload-page__submit-wrap">
        <view class="upload-page__submit" :class="{ 'upload-page__submit--disabled': submitting }" @tap="handleSubmit">
          <text class="upload-page__submit-text">{{ $t('common.submit') }}</text>
        </view>
      </view>

      <view class="upload-page__bottom-space"></view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { uploadAsset, uploadAssetFile } from '@/api/asset'

const { t } = useI18n()

const form = ref({
  name: '',
  description: '',
  category: '',
  coverUrl: '',
  coverPath: '',
  fileName: '',
  fileSize: '',
  filePath: '',
  tags: [],
  priceMode: 'free',
  price: '',
  licenseType: ''
})

const tagInput = ref('')
const submitting = ref(false)
const uploadProgress = ref(0)

const categoryValues = ['image', 'model', 'audio', 'template']
const categoryLabels = computed(() => [
  t('market.catImage'),
  t('market.catModel'),
  t('market.catAudio'),
  t('market.catTemplate')
])

const licenseValues = ['personal', 'commercial', 'exclusive']
const licenseLabels = computed(() => [
  t('market.licensePersonal'),
  t('market.licenseCommercial'),
  t('market.licenseExclusive')
])

const pricingTabs = computed(() => [
  { value: 'free', label: t('market.priceFree') },
  { value: 'paid', label: t('market.pricePaid') },
  { value: 'license', label: t('market.priceLicense') }
])

const onInput = (field, e) => {
  form.value[field] = e.detail.value
}

const onCategoryChange = (e) => {
  form.value.category = categoryValues[e.detail.value]
}

const onLicenseChange = (e) => {
  form.value.licenseType = licenseValues[e.detail.value]
}

const switchPricing = (val) => {
  form.value.priceMode = val
  if (val === 'free') {
    form.value.price = ''
    form.value.licenseType = ''
  }
}

const chooseCover = () => {
  uni.chooseImage({
    count: 1,
    sizeType: ['compressed'],
    mediaType: ['image'],
    success: (res) => {
      const file = res.tempFiles[0]
      form.value.coverUrl = file.path
      form.value.coverPath = file.path
    }
  })
}

const chooseFile = () => {
  uni.chooseFile({
    count: 1,
    type: 'all',
    success: (res) => {
      const file = res.tempFiles[0]
      form.value.fileName = file.name || file.path.split('/').pop()
      form.value.fileSize = formatFileSize(file.size)
      form.value.filePath = file.path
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
  form.value.fileName = ''
  form.value.fileSize = ''
  form.value.filePath = ''
}

const onTagInput = (e) => {
  tagInput.value = e.detail.value
}

const addTag = () => {
  const tag = tagInput.value.trim()
  if (!tag) return
  if (form.value.tags.includes(tag)) {
    uni.showToast({ title: '标签已存在', icon: 'none' })
    return
  }
  if (form.value.tags.length >= 10) {
    uni.showToast({ title: '最多添加10个标签', icon: 'none' })
    return
  }
  form.value.tags.push(tag)
  tagInput.value = ''
}

const removeTag = (index) => {
  form.value.tags.splice(index, 1)
}

const validate = () => {
  if (!form.value.name.trim()) {
    uni.showToast({ title: t('market.assetNamePlaceholder'), icon: 'none' })
    return false
  }
  if (!form.value.description.trim()) {
    uni.showToast({ title: t('market.assetDescPlaceholder'), icon: 'none' })
    return false
  }
  if (!form.value.category) {
    uni.showToast({ title: t('market.assetCategory'), icon: 'none' })
    return false
  }
  if (!form.value.coverPath) {
    uni.showToast({ title: t('market.assetCover'), icon: 'none' })
    return false
  }
  if (!form.value.filePath) {
    uni.showToast({ title: t('market.assetFiles'), icon: 'none' })
    return false
  }
  if (form.value.priceMode === 'paid' && (!form.value.price || Number(form.value.price) <= 0)) {
    uni.showToast({ title: t('market.priceAmountPlaceholder'), icon: 'none' })
    return false
  }
  if (form.value.priceMode === 'license') {
    if (!form.value.licenseType) {
      uni.showToast({ title: t('market.licenseType'), icon: 'none' })
      return false
    }
    if (!form.value.price || Number(form.value.price) <= 0) {
      uni.showToast({ title: t('market.priceAmountPlaceholder'), icon: 'none' })
      return false
    }
  }
  return true
}

const handleSubmit = async () => {
  if (submitting.value) return
  if (!validate()) return

  submitting.value = true
  uploadProgress.value = 10

  try {
    if (form.value.coverPath) {
      uploadProgress.value = 20
      const coverRes = await uploadAssetFile(form.value.coverPath, { type: 'cover' })
      form.value.coverUrl = coverRes.url || coverRes
      uploadProgress.value = 50
    }

    if (form.value.filePath) {
      const fileRes = await uploadAssetFile(form.value.filePath, { type: 'asset' })
      uploadProgress.value = 80
    }

    const data = {
      name: form.value.name,
      description: form.value.description,
      category: form.value.category,
      cover: form.value.coverUrl,
      tags: form.value.tags,
      priceMode: form.value.priceMode,
      price: form.value.priceMode !== 'free' ? Number(form.value.price) : 0,
      licenseType: form.value.licenseType || ''
    }

    uploadProgress.value = 90
    await uploadAsset(data)
    uploadProgress.value = 100

    uni.showToast({ title: t('common.success'), icon: 'success' })
    setTimeout(() => {
      uni.navigateBack()
    }, 1500)
  } catch (e) {
    uploadProgress.value = 0
    uni.showToast({ title: t('common.fail'), icon: 'none' })
  } finally {
    submitting.value = false
  }
}
</script>

<style lang="scss" scoped>
.upload-page {
  min-height: 100vh;
  background: #0a0e27;

  &__scroll {
    height: calc(100vh - var(--window-top));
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

  &__picker {
    height: 80rpx;
    background: #161b4a;
    border-radius: 16rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);
    padding: 0 24rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__picker-text {
    font-size: 28rpx;
    color: #ffffff;

    &--placeholder {
      color: #5a5e72;
    }
  }

  &__picker-arrow {
    width: 16rpx;
    height: 16rpx;
    border-top: 4rpx solid #8b8fa3;
    border-right: 4rpx solid #8b8fa3;
    transform: rotate(135deg);
  }

  &__upload-area {
    width: 100%;
    min-height: 240rpx;
    background: #161b4a;
    border-radius: 16rpx;
    border: 2rpx dashed rgba(0, 212, 255, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
    position: relative;

    &--file {
      min-height: 160rpx;
    }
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

    &--file {
      border-color: rgba(124, 77, 255, 0.4);

      &::before {
        background: #7c4dff;
      }

      &::after {
        background: #7c4dff;
      }
    }
  }

  &__upload-text {
    font-size: 24rpx;
    color: #5a5e72;
  }

  &__cover-preview {
    width: 100%;
    height: 360rpx;
  }

  &__upload-replace {
    position: absolute;
    bottom: 16rpx;
    right: 16rpx;
    padding: 8rpx 20rpx;
    background: rgba(0, 0, 0, 0.6);
    border-radius: 8rpx;
  }

  &__upload-replace-text {
    font-size: 22rpx;
    color: #ffffff;
  }

  &__file-info {
    display: flex;
    align-items: center;
    padding: 24rpx;
    width: 100%;
  }

  &__file-icon {
    width: 64rpx;
    height: 64rpx;
    background: rgba(124, 77, 255, 0.15);
    border: 2rpx solid rgba(124, 77, 255, 0.3);
    border-radius: 12rpx;
    margin-right: 20rpx;
    flex-shrink: 0;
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
    font-size: 28rpx;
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

  &__tags-input-wrap {
    margin-bottom: 16rpx;
  }

  &__tags-input {
    height: 80rpx;
    background: #161b4a;
    border-radius: 16rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);
    padding: 0 24rpx;
    font-size: 28rpx;
    color: #ffffff;
  }

  &__tags-list {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
  }

  &__tag {
    display: flex;
    align-items: center;
    gap: 8rpx;
    padding: 10rpx 20rpx;
    background: rgba(0, 212, 255, 0.1);
    border: 1rpx solid rgba(0, 212, 255, 0.25);
    border-radius: 8rpx;
  }

  &__tag-text {
    font-size: 24rpx;
    color: #00d4ff;
  }

  &__tag-remove {
    width: 28rpx;
    height: 28rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__tag-remove-icon {
    width: 16rpx;
    height: 16rpx;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 16rpx;
      height: 3rpx;
      background: #00d4ff;
      border-radius: 2rpx;
      transform: translate(-50%, -50%) rotate(45deg);
    }

    &::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 16rpx;
      height: 3rpx;
      background: #00d4ff;
      border-radius: 2rpx;
      transform: translate(-50%, -50%) rotate(-45deg);
    }
  }

  &__pricing-tabs {
    display: flex;
    gap: 16rpx;
    margin-bottom: 24rpx;
  }

  &__pricing-tab {
    flex: 1;
    height: 72rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #161b4a;
    border-radius: 16rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);

    &--active {
      background: rgba(0, 212, 255, 0.15);
      border-color: rgba(0, 212, 255, 0.4);

      .upload-page__pricing-tab-text {
        color: #00d4ff;
      }
    }
  }

  &__pricing-tab-text {
    font-size: 28rpx;
    color: #8b8fa3;
    font-weight: 500;
  }

  &__price-input-wrap {
    display: flex;
    align-items: center;
    height: 80rpx;
    background: #161b4a;
    border-radius: 16rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);
    padding: 0 24rpx;
    margin-top: 16rpx;
  }

  &__price-symbol {
    font-size: 32rpx;
    color: #00d4ff;
    font-weight: 700;
    margin-right: 12rpx;
  }

  &__price-input {
    flex: 1;
    height: 80rpx;
    font-size: 28rpx;
    color: #ffffff;
  }

  &__license-section {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }

  &__progress {
    padding: 0 24rpx 24rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12rpx;
  }

  &__progress-bar {
    width: 100%;
    height: 8rpx;
    background: rgba(255, 255, 255, 0.1);
    border-radius: 4rpx;
    overflow: hidden;
  }

  &__progress-fill {
    height: 100%;
    background: linear-gradient(90deg, #00d4ff, #7c4dff);
    border-radius: 4rpx;
    transition: width 0.3s ease;
  }

  &__progress-text {
    font-size: 24rpx;
    color: #00d4ff;
  }

  &__submit-wrap {
    padding: 24rpx;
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
  }

  &__submit-text {
    font-size: 32rpx;
    color: #ffffff;
    font-weight: 700;
  }

  &__bottom-space {
    height: 48rpx;
  }
}
</style>
