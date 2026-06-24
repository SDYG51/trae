<template>
  <view class="sc-loading" :class="{ 'sc-loading--fullscreen': fullscreen }">
    <view class="sc-loading__orbit">
      <view class="sc-loading__orbit-track"></view>
      <view class="sc-loading__orbit-dot sc-loading__orbit-dot--1"></view>
      <view class="sc-loading__orbit-dot sc-loading__orbit-dot--2"></view>
      <view class="sc-loading__orbit-dot sc-loading__orbit-dot--3"></view>
      <view class="sc-loading__orbit-center"></view>
    </view>
    <text class="sc-loading__text">{{ text || $t('common.loading') }}</text>
  </view>
</template>

<script setup>
const props = defineProps({
  fullscreen: { type: Boolean, default: false },
  text: { type: String, default: '' }
})
</script>

<style lang="scss" scoped>
.sc-loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 48rpx;
  gap: 32rpx;

  &--fullscreen {
    position: fixed;
    inset: 0;
    background: rgba(10, 14, 39, 0.85);
    z-index: 9999;
  }

  &__orbit {
    position: relative;
    width: 120rpx;
    height: 120rpx;

    &-track {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 3rpx solid rgba(0, 212, 255, 0.15);
    }

    &-center {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 16rpx;
      height: 16rpx;
      background: #7c4dff;
      border-radius: 50%;
      box-shadow: 0 0 16rpx rgba(124, 77, 255, 0.6);
    }

    &-dot {
      position: absolute;
      width: 12rpx;
      height: 12rpx;
      border-radius: 50%;
      background: #00d4ff;
      box-shadow: 0 0 12rpx rgba(0, 212, 255, 0.6);

      &--1 {
        top: 0;
        left: 50%;
        transform: translateX(-50%);
        animation: orbit1 2s linear infinite;
      }

      &--2 {
        top: 50%;
        right: 0;
        transform: translateY(-50%);
        animation: orbit2 2s linear infinite;
        animation-delay: 0.67s;
        width: 10rpx;
        height: 10rpx;
        background: #7c4dff;
        box-shadow: 0 0 12rpx rgba(124, 77, 255, 0.6);
      }

      &--3 {
        bottom: 0;
        left: 50%;
        transform: translateX(-50%);
        animation: orbit3 2s linear infinite;
        animation-delay: 1.33s;
        width: 8rpx;
        height: 8rpx;
        background: #00d4ff;
        box-shadow: 0 0 8rpx rgba(0, 212, 255, 0.4);
      }
    }
  }

  &__text {
    font-size: 26rpx;
    color: #8b8fa3;
    letter-spacing: 2rpx;
  }
}

@keyframes orbit1 {
  0% {
    top: 0;
    left: 50%;
    transform: translateX(-50%);
  }
  25% {
    top: 50%;
    left: 100%;
    transform: translate(-100%, -50%);
  }
  50% {
    top: 100%;
    left: 50%;
    transform: translate(-50%, -100%);
  }
  75% {
    top: 50%;
    left: 0;
    transform: translateY(-50%);
  }
  100% {
    top: 0;
    left: 50%;
    transform: translateX(-50%);
  }
}

@keyframes orbit2 {
  0% {
    top: 50%;
    right: 0;
    transform: translateY(-50%);
  }
  25% {
    top: 100%;
    right: 50%;
    transform: translate(50%, -100%);
  }
  50% {
    top: 50%;
    right: 100%;
    transform: translate(100%, -50%);
  }
  75% {
    top: 0;
    right: 50%;
    transform: translate(50%, 0);
  }
  100% {
    top: 50%;
    right: 0;
    transform: translateY(-50%);
  }
}

@keyframes orbit3 {
  0% {
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
  }
  25% {
    bottom: 50%;
    left: 0;
    transform: translateY(50%);
  }
  50% {
    bottom: 100%;
    left: 50%;
    transform: translate(-50%, 100%);
  }
  75% {
    bottom: 50%;
    left: 100%;
    transform: translate(-100%, 50%);
  }
  100% {
    bottom: 0;
    left: 50%;
    transform: translateX(-50%);
  }
}
</style>
