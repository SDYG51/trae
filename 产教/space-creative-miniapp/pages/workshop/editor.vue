<template>
  <view class="editor-page">
    <sc-nav-bar :title="$t('workshop.editor')">
      <template #right>
        <view class="editor-page__mode-toggle" @tap="toggleWireframe">
          <text class="editor-page__mode-text">{{ wireframe ? $t('workshop.wireframeMode') : $t('workshop.solidMode') }}</text>
        </view>
      </template>
    </sc-nav-bar>

    <view class="editor-page__viewer">
      <sc-3d-viewer
        ref="viewerRef"
        :model-url="currentModel"
        :auto-rotate="autoRotate"
        canvas-id="editor-canvas"
        @loaded="onModelLoaded"
        @error="onModelError"
      />
    </view>

    <view class="editor-page__toolbar">
      <view class="editor-page__tool" :class="{ 'editor-page__tool--active': mode === 'rotate' }" @tap="setMode('rotate')">
        <view class="editor-page__tool-icon editor-page__tool-icon--rotate"></view>
        <text class="editor-page__tool-label">{{ $t('workshop.rotate') }}</text>
      </view>
      <view class="editor-page__tool" :class="{ 'editor-page__tool--active': mode === 'scale' }" @tap="setMode('scale')">
        <view class="editor-page__tool-icon editor-page__tool-icon--scale"></view>
        <text class="editor-page__tool-label">{{ $t('workshop.scale') }}</text>
      </view>
      <view class="editor-page__tool" @tap="showMaterialPanel = true">
        <view class="editor-page__tool-icon editor-page__tool-icon--material"></view>
        <text class="editor-page__tool-label">{{ $t('workshop.material') }}</text>
      </view>
      <view class="editor-page__tool" @tap="showColorPicker = true">
        <view class="editor-page__tool-icon editor-page__tool-icon--color"></view>
        <text class="editor-page__tool-label">{{ $t('workshop.color') }}</text>
      </view>
      <view class="editor-page__tool" @tap="resetView">
        <view class="editor-page__tool-icon editor-page__tool-icon--reset"></view>
        <text class="editor-page__tool-label">{{ $t('workshop.reset') }}</text>
      </view>
      <view class="editor-page__tool" @tap="exportImage">
        <view class="editor-page__tool-icon editor-page__tool-icon--export"></view>
        <text class="editor-page__tool-label">{{ $t('workshop.exportImage') }}</text>
      </view>
    </view>

    <view class="editor-page__model-btn" @tap="showModelDrawer = true">
      <view class="editor-page__model-btn-icon"></view>
      <text class="editor-page__model-btn-text">{{ $t('workshop.selectModel') }}</text>
    </view>

    <view v-if="showModelDrawer" class="editor-page__overlay" @tap="showModelDrawer = false"></view>
    <view class="editor-page__drawer" :class="{ 'editor-page__drawer--open': showModelDrawer }">
      <view class="editor-page__drawer-header">
        <text class="editor-page__drawer-title">{{ $t('workshop.selectModel') }}</text>
        <view class="editor-page__drawer-close" @tap="showModelDrawer = false"></view>
      </view>
      <scroll-view class="editor-page__drawer-scroll" scroll-y>
        <view class="editor-page__model-grid">
          <view
            v-for="item in modelList"
            :key="item.id"
            class="editor-page__model-item"
            :class="{ 'editor-page__model-item--active': currentModel === item.url }"
            @tap="selectModel(item)"
          >
            <view class="editor-page__model-icon" :class="'editor-page__model-icon--' + item.type">
              <view class="editor-page__model-icon-inner" :class="'editor-page__model-icon-inner--' + item.type"></view>
            </view>
            <text class="editor-page__model-name">{{ item.name }}</text>
          </view>
        </view>
      </scroll-view>
    </view>

    <view v-if="showMaterialPanel" class="editor-page__overlay" @tap="showMaterialPanel = false"></view>
    <view class="editor-page__panel" :class="{ 'editor-page__panel--open': showMaterialPanel }">
      <view class="editor-page__panel-header">
        <text class="editor-page__panel-title">{{ $t('workshop.material') }}</text>
        <view class="editor-page__panel-close" @tap="showMaterialPanel = false"></view>
      </view>
      <view class="editor-page__material-list">
        <view
          v-for="item in materialList"
          :key="item.value"
          class="editor-page__material-item"
          :class="{ 'editor-page__material-item--active': currentMaterial === item.value }"
          @tap="selectMaterial(item.value)"
        >
          <view class="editor-page__material-preview" :class="'editor-page__material-preview--' + item.value"></view>
          <text class="editor-page__material-name">{{ item.label }}</text>
        </view>
      </view>
    </view>

    <view v-if="showColorPicker" class="editor-page__overlay" @tap="showColorPicker = false"></view>
    <view class="editor-page__panel" :class="{ 'editor-page__panel--open': showColorPicker }">
      <view class="editor-page__panel-header">
        <text class="editor-page__panel-title">{{ $t('workshop.color') }}</text>
        <view class="editor-page__panel-close" @tap="showColorPicker = false"></view>
      </view>
      <view class="editor-page__color-grid">
        <view
          v-for="item in presetColors"
          :key="item"
          class="editor-page__color-item"
          :class="{ 'editor-page__color-item--active': currentColor === item }"
          :style="{ background: item }"
          @tap="selectColor(item)"
        >
          <view v-if="currentColor === item" class="editor-page__color-check"></view>
        </view>
      </view>
      <view class="editor-page__color-custom">
        <text class="editor-page__color-custom-label">{{ $t('workshop.customColor') }}</text>
        <input
          class="editor-page__color-input"
          type="text"
          v-model="customColor"
          placeholder="#00d4ff"
          @confirm="selectColor(customColor)"
        />
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const viewerRef = ref(null)
const mode = ref('rotate')
const wireframe = ref(false)
const autoRotate = ref(true)
const currentModel = ref('')
const currentMaterial = ref('metal')
const currentColor = ref('#00d4ff')
const customColor = ref('')
const showModelDrawer = ref(false)
const showMaterialPanel = ref(false)
const showColorPicker = ref(false)

const modelList = computed(() => [
  { id: 1, name: t('workshop.templateRocket'), type: 'rocket', url: '/static/models/rocket.glb' },
  { id: 2, name: t('workshop.templateSatellite'), type: 'satellite', url: '/static/models/satellite.glb' },
  { id: 3, name: t('workshop.templateAstronaut'), type: 'astronaut', url: '/static/models/astronaut.glb' },
  { id: 4, name: t('workshop.spaceStation'), type: 'station', url: '/static/models/station.glb' }
])

const materialList = computed(() => [
  { value: 'metal', label: t('workshop.materialMetal') },
  { value: 'plastic', label: t('workshop.materialPlastic') },
  { value: 'glass', label: t('workshop.materialGlass') },
  { value: 'glow', label: t('workshop.materialGlow') }
])

const presetColors = [
  '#00d4ff', '#7c4dff', '#ff5252', '#ffab00', '#00e676',
  '#ffffff', '#8b8fa3', '#1a1a2e', '#e040fb', '#00bcd4'
]

const setMode = (m) => {
  mode.value = m
  autoRotate.value = m === 'rotate'
}

const toggleWireframe = () => {
  wireframe.value = !wireframe.value
}

const selectModel = (item) => {
  currentModel.value = item.url
  showModelDrawer.value = false
}

const selectMaterial = (value) => {
  currentMaterial.value = value
  showMaterialPanel.value = false
}

const selectColor = (color) => {
  if (color) {
    currentColor.value = color
  }
  showColorPicker.value = false
}

const resetView = () => {
  if (viewerRef.value) {
    viewerRef.value.resetView()
  }
}

const exportImage = () => {
  uni.showLoading({ title: t('common.loading') })
  setTimeout(() => {
    uni.hideLoading()
    uni.showToast({ title: t('common.success'), icon: 'none' })
  }, 1000)
}

const onModelLoaded = () => {
  uni.hideLoading()
}

const onModelError = () => {
  uni.showToast({ title: t('common.fail'), icon: 'none' })
}
</script>

<style lang="scss" scoped>
.editor-page {
  min-height: 100vh;
  background: #0a0e27;
  display: flex;
  flex-direction: column;

  &__viewer {
    flex: 1;
    margin: 24rpx;
    border-radius: 24rpx;
    overflow: hidden;
    background: #0a0e27;
    min-height: 600rpx;
  }

  &__mode-toggle {
    padding: 8rpx 20rpx;
    border-radius: 20rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.4);
    background: rgba(0, 212, 255, 0.1);
  }

  &__mode-text {
    font-size: 22rpx;
    color: #00d4ff;
  }

  &__toolbar {
    display: flex;
    justify-content: space-around;
    padding: 20rpx 16rpx;
    margin: 0 24rpx;
    background: #161b4a;
    border-radius: 24rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.1);
  }

  &__tool {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
    padding: 8rpx 12rpx;
    border-radius: 16rpx;
    transition: all 0.3s;

    &--active {
      background: rgba(0, 212, 255, 0.1);
    }

    &-icon {
      width: 48rpx;
      height: 48rpx;
      border-radius: 12rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      position: relative;

      &--rotate {
        &::after {
          content: '';
          width: 28rpx;
          height: 28rpx;
          border: 3rpx solid #8b8fa3;
          border-top-color: transparent;
          border-radius: 50%;
          border-top: 3rpx solid transparent;
        }
      }

      &--scale {
        &::before {
          content: '';
          width: 20rpx;
          height: 20rpx;
          border: 3rpx solid #8b8fa3;
          border-radius: 4rpx;
        }
        &::after {
          content: '';
          position: absolute;
          top: 8rpx;
          right: 4rpx;
          width: 16rpx;
          height: 16rpx;
          border: 3rpx solid #8b8fa3;
          border-radius: 4rpx;
          background: #161b4a;
        }
      }

      &--material {
        &::after {
          content: '';
          width: 24rpx;
          height: 24rpx;
          border-radius: 50%;
          background: linear-gradient(135deg, #8b8fa3, #5a5e72);
        }
      }

      &--color {
        &::after {
          content: '';
          width: 24rpx;
          height: 24rpx;
          border-radius: 50%;
          background: linear-gradient(135deg, #00d4ff, #7c4dff);
        }
      }

      &--reset {
        &::after {
          content: '';
          width: 20rpx;
          height: 20rpx;
          border: 3rpx solid #8b8fa3;
          border-radius: 50%;
          position: relative;
        }
      }

      &--export {
        &::after {
          content: '';
          width: 22rpx;
          height: 22rpx;
          border: 3rpx solid #8b8fa3;
          border-top: none;
          border-left: none;
          transform: rotate(45deg) translate(-4rpx, -4rpx);
        }
      }
    }

    &--active &-icon--rotate::after {
      border-color: #00d4ff;
      border-top-color: transparent;
    }

    &--active &-icon--scale::before,
    &--active &-icon--scale::after {
      border-color: #00d4ff;
    }

    &-label {
      font-size: 20rpx;
      color: #8b8fa3;
    }

    &--active &-label {
      color: #00d4ff;
    }
  }

  &__model-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
    margin: 20rpx 24rpx 32rpx;
    padding: 20rpx;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.15);

    &-icon {
      width: 0;
      height: 0;
      border-left: 12rpx solid transparent;
      border-right: 12rpx solid transparent;
      border-top: 12rpx solid #00d4ff;
    }

    &-text {
      font-size: 28rpx;
      color: #00d4ff;
      font-weight: 500;
    }
  }

  &__overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 100;
  }

  &__drawer {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    max-height: 70vh;
    background: #161b4a;
    border-radius: 32rpx 32rpx 0 0;
    z-index: 101;
    transform: translateY(100%);
    transition: transform 0.3s ease;

    &--open {
      transform: translateY(0);
    }

    &-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 32rpx 32rpx 24rpx;
      border-bottom: 2rpx solid rgba(255, 255, 255, 0.06);
    }

    &-title {
      font-size: 32rpx;
      color: #ffffff;
      font-weight: 600;
    }

    &-close {
      width: 24rpx;
      height: 24rpx;
      position: relative;

      &::before,
      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 24rpx;
        height: 3rpx;
        background: #8b8fa3;
      }

      &::before {
        transform: translate(-50%, -50%) rotate(45deg);
      }

      &::after {
        transform: translate(-50%, -50%) rotate(-45deg);
      }
    }

    &-scroll {
      max-height: calc(70vh - 100rpx);
      padding: 24rpx;
    }
  }

  &__model-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 20rpx;
  }

  &__model-item {
    width: calc(50% - 10rpx);
    padding: 28rpx 24rpx;
    background: #111640;
    border-radius: 20rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);
    display: flex;
    align-items: center;
    gap: 20rpx;
    transition: all 0.3s;

    &--active {
      border-color: #00d4ff;
      background: rgba(0, 212, 255, 0.08);
    }
  }

  &__model-icon {
    width: 64rpx;
    height: 64rpx;
    border-radius: 16rpx;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;

    &--rocket {
      background: linear-gradient(135deg, rgba(255, 82, 82, 0.2), rgba(255, 82, 82, 0.05));
      border: 2rpx solid rgba(255, 82, 82, 0.3);
    }
    &--satellite {
      background: linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(0, 212, 255, 0.05));
      border: 2rpx solid rgba(0, 212, 255, 0.3);
    }
    &--astronaut {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.15), rgba(255, 255, 255, 0.03));
      border: 2rpx solid rgba(255, 255, 255, 0.2);
    }
    &--station {
      background: linear-gradient(135deg, rgba(124, 77, 255, 0.2), rgba(124, 77, 255, 0.05));
      border: 2rpx solid rgba(124, 77, 255, 0.3);
    }
  }

  &__model-icon-inner {
    &--rocket {
      width: 20rpx;
      height: 32rpx;
      background: linear-gradient(180deg, #ff5252, #ff8a80);
      border-radius: 10rpx 10rpx 4rpx 4rpx;
    }
    &--satellite {
      width: 24rpx;
      height: 24rpx;
      border: 3rpx solid #00d4ff;
      border-radius: 50%;
    }
    &--astronaut {
      width: 24rpx;
      height: 24rpx;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.4);
    }
    &--station {
      width: 28rpx;
      height: 16rpx;
      border: 3rpx solid #7c4dff;
      border-radius: 8rpx;
    }
  }

  &__model-name {
    font-size: 26rpx;
    color: #ffffff;
    font-weight: 500;
  }

  &__model-item--active &__model-name {
    color: #00d4ff;
  }

  &__panel {
    position: fixed;
    left: 0;
    right: 0;
    bottom: 0;
    background: #161b4a;
    border-radius: 32rpx 32rpx 0 0;
    z-index: 101;
    transform: translateY(100%);
    transition: transform 0.3s ease;
    padding-bottom: env(safe-area-inset-bottom);

    &--open {
      transform: translateY(0);
    }

    &-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 32rpx 32rpx 24rpx;
      border-bottom: 2rpx solid rgba(255, 255, 255, 0.06);
    }

    &-title {
      font-size: 32rpx;
      color: #ffffff;
      font-weight: 600;
    }

    &-close {
      width: 24rpx;
      height: 24rpx;
      position: relative;

      &::before,
      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 24rpx;
        height: 3rpx;
        background: #8b8fa3;
      }

      &::before {
        transform: translate(-50%, -50%) rotate(45deg);
      }

      &::after {
        transform: translate(-50%, -50%) rotate(-45deg);
      }
    }
  }

  &__material-list {
    display: flex;
    padding: 28rpx 32rpx;
    gap: 24rpx;
  }

  &__material-item {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 12rpx;
    padding: 20rpx 0;
    border-radius: 16rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);
    background: #111640;
    transition: all 0.3s;

    &--active {
      border-color: #00d4ff;
      background: rgba(0, 212, 255, 0.08);
    }
  }

  &__material-preview {
    width: 56rpx;
    height: 56rpx;
    border-radius: 50%;

    &--metal {
      background: linear-gradient(135deg, #8b8fa3, #c0c4d8);
      box-shadow: 0 0 16rpx rgba(139, 143, 163, 0.4);
    }
    &--plastic {
      background: linear-gradient(135deg, #00d4ff, #33ddff);
      box-shadow: 0 0 16rpx rgba(0, 212, 255, 0.4);
    }
    &--glass {
      background: linear-gradient(135deg, rgba(255, 255, 255, 0.3), rgba(255, 255, 255, 0.1));
      border: 2rpx solid rgba(255, 255, 255, 0.3);
      box-shadow: 0 0 16rpx rgba(255, 255, 255, 0.2);
    }
    &--glow {
      background: linear-gradient(135deg, #7c4dff, #e040fb);
      box-shadow: 0 0 24rpx rgba(124, 77, 255, 0.6);
    }
  }

  &__material-name {
    font-size: 22rpx;
    color: #8b8fa3;
  }

  &__material-item--active &__material-name {
    color: #00d4ff;
  }

  &__color-grid {
    display: flex;
    flex-wrap: wrap;
    padding: 28rpx 32rpx;
    gap: 20rpx;
  }

  &__color-item {
    width: 72rpx;
    height: 72rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 4rpx solid transparent;
    transition: all 0.3s;

    &--active {
      border-color: #ffffff;
      transform: scale(1.1);
    }
  }

  &__color-check {
    width: 20rpx;
    height: 12rpx;
    border-left: 4rpx solid #ffffff;
    border-bottom: 4rpx solid #ffffff;
    transform: rotate(-45deg) translateY(-4rpx);
  }

  &__color-custom {
    display: flex;
    align-items: center;
    padding: 0 32rpx 32rpx;
    gap: 20rpx;

    &-label {
      font-size: 26rpx;
      color: #8b8fa3;
      flex-shrink: 0;
    }
  }

  &__color-input {
    flex: 1;
    height: 64rpx;
    background: #111640;
    border-radius: 12rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.1);
    padding: 0 20rpx;
    font-size: 26rpx;
    color: #ffffff;
  }
}
</style>
