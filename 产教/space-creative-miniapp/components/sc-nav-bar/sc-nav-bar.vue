<template>
  <view class="sc-nav-bar-wrapper">
    <view class="sc-nav-bar" :style="navBarStyle">
      <view :style="{ height: statusBarHeight + 'px' }"></view>
      <view class="sc-nav-bar__content">
        <view v-if="back" class="sc-nav-bar__back" @tap="handleBack">
          <view class="sc-nav-bar__back-icon"></view>
          <text class="sc-nav-bar__back-text">{{ $t('common.back') }}</text>
        </view>
        <view class="sc-nav-bar__title">
          <text class="sc-nav-bar__title-text">{{ title }}</text>
        </view>
        <view class="sc-nav-bar__right">
          <slot name="right"></slot>
        </view>
      </view>
    </view>
    <view v-if="!transparent" :style="{ height: (statusBarHeight + 44) + 'px' }"></view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'

const props = defineProps({
  title: { type: String, default: '' },
  back: { type: Boolean, default: true },
  background: { type: String, default: '' },
  transparent: { type: Boolean, default: false }
})

const statusBarHeight = ref(0)
const sysInfo = uni.getSystemInfoSync()
statusBarHeight.value = sysInfo.statusBarHeight || 0

const navBarStyle = computed(() => {
  const style = {}
  if (props.transparent) {
    style.position = 'fixed'
    style.top = '0'
    style.left = '0'
    style.right = '0'
    style.zIndex = '999'
    style.background = props.background || 'transparent'
  } else {
    style.background = props.background || 'linear-gradient(135deg, #0a0e27 0%, #111640 100%)'
  }
  return style
})

const handleBack = () => {
  uni.navigateBack({ delta: 1 })
}
</script>

<style lang="scss" scoped>
.sc-nav-bar {
  width: 100%;

  &__content {
    display: flex;
    align-items: center;
    height: 88rpx;
    padding: 0 24rpx;
    position: relative;
  }

  &__back {
    display: flex;
    align-items: center;
    padding: 12rpx 8rpx 12rpx 0;
    z-index: 1;

    &-icon {
      width: 20rpx;
      height: 20rpx;
      border-left: 4rpx solid #ffffff;
      border-bottom: 4rpx solid #ffffff;
      transform: rotate(45deg);
      margin-right: 8rpx;
    }

    &-text {
      font-size: 28rpx;
      color: #00d4ff;
    }
  }

  &__title {
    flex: 1;
    text-align: center;
    position: absolute;
    left: 0;
    right: 0;
    display: flex;
    justify-content: center;
    align-items: center;
    pointer-events: none;

    &-text {
      font-size: 34rpx;
      font-weight: 600;
      color: #ffffff;
      letter-spacing: 2rpx;
    }
  }

  &__right {
    z-index: 1;
    display: flex;
    align-items: center;
  }
}
</style>
