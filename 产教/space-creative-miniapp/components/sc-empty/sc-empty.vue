<template>
  <view class="sc-empty">
    <view class="sc-empty__illustration">
      <view class="sc-empty__planet">
        <view class="sc-empty__planet-ring"></view>
        <view class="sc-empty__planet-surface"></view>
      </view>
      <view class="sc-empty__rocket">
        <view class="sc-empty__rocket-body"></view>
        <view class="sc-empty__rocket-flame"></view>
      </view>
      <view class="sc-empty__stars">
        <view class="sc-empty__star sc-empty__star--1"></view>
        <view class="sc-empty__star sc-empty__star--2"></view>
        <view class="sc-empty__star sc-empty__star--3"></view>
        <view class="sc-empty__star sc-empty__star--4"></view>
        <view class="sc-empty__star sc-empty__star--5"></view>
      </view>
    </view>
    <text class="sc-empty__text">{{ text || $t('common.noData') }}</text>
    <view v-if="actionText" class="sc-empty__action" @tap="handleAction">
      <text class="sc-empty__action-text">{{ actionText }}</text>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  text: { type: String, default: '' },
  actionText: { type: String, default: '' }
})

const emit = defineEmits(['action'])

const handleAction = () => {
  emit('action')
}
</script>

<style lang="scss" scoped>
.sc-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80rpx 48rpx;

  &__illustration {
    position: relative;
    width: 320rpx;
    height: 320rpx;
    margin-bottom: 40rpx;
  }

  &__planet {
    position: absolute;
    bottom: 20rpx;
    left: 50%;
    transform: translateX(-50%);
    width: 180rpx;
    height: 180rpx;

    &-surface {
      width: 100%;
      height: 100%;
      border-radius: 50%;
      background: linear-gradient(135deg, #111640, #1c2258);
      border: 2rpx solid rgba(0, 212, 255, 0.2);
      box-shadow: 0 0 40rpx rgba(0, 212, 255, 0.1);
    }

    &-ring {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%) rotateX(70deg);
      width: 260rpx;
      height: 260rpx;
      border-radius: 50%;
      border: 4rpx solid rgba(124, 77, 255, 0.3);
      z-index: -1;
    }
  }

  &__rocket {
    position: absolute;
    top: 20rpx;
    right: 60rpx;
    animation: rocketFloat 3s ease-in-out infinite;

    &-body {
      width: 32rpx;
      height: 64rpx;
      background: linear-gradient(180deg, #ffffff, #8b8fa3);
      border-radius: 16rpx 16rpx 4rpx 4rpx;
      position: relative;

      &::before {
        content: '';
        position: absolute;
        top: 16rpx;
        left: 50%;
        transform: translateX(-50%);
        width: 10rpx;
        height: 10rpx;
        background: #00d4ff;
        border-radius: 50%;
      }

      &::after {
        content: '';
        position: absolute;
        bottom: -8rpx;
        left: -6rpx;
        width: 0;
        height: 0;
        border-left: 10rpx solid transparent;
        border-right: 10rpx solid transparent;
        border-top: 16rpx solid #7c4dff;
      }
    }

    &-flame {
      position: absolute;
      bottom: -24rpx;
      left: 50%;
      transform: translateX(-50%);
      width: 16rpx;
      height: 24rpx;
      background: linear-gradient(180deg, #ffab00, #ff5252);
      border-radius: 0 0 8rpx 8rpx;
      animation: flameFlicker 0.3s ease-in-out infinite alternate;
    }
  }

  &__stars {
    position: absolute;
    inset: 0;
  }

  &__star {
    position: absolute;
    width: 6rpx;
    height: 6rpx;
    background: #ffffff;
    border-radius: 50%;
    animation: starTwinkle 2s ease-in-out infinite;

    &--1 { top: 20rpx; left: 30rpx; animation-delay: 0s; }
    &--2 { top: 60rpx; right: 20rpx; animation-delay: 0.5s; width: 4rpx; height: 4rpx; }
    &--3 { top: 140rpx; left: 20rpx; animation-delay: 1s; width: 8rpx; height: 8rpx; }
    &--4 { bottom: 80rpx; right: 40rpx; animation-delay: 1.5s; width: 4rpx; height: 4rpx; }
    &--5 { top: 100rpx; left: 50%; animation-delay: 0.8s; }
  }

  &__text {
    font-size: 28rpx;
    color: #8b8fa3;
    text-align: center;
    margin-bottom: 32rpx;
  }

  &__action {
    padding: 16rpx 48rpx;
    background: linear-gradient(135deg, #00d4ff, #7c4dff);
    border-radius: 40rpx;

    &:active {
      transform: scale(0.95);
    }

    &-text {
      font-size: 28rpx;
      color: #ffffff;
      font-weight: 500;
    }
  }
}

@keyframes rocketFloat {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-16rpx);
  }
}

@keyframes flameFlicker {
  0% {
    height: 20rpx;
    opacity: 0.8;
  }
  100% {
    height: 28rpx;
    opacity: 1;
  }
}

@keyframes starTwinkle {
  0%, 100% {
    opacity: 0.3;
  }
  50% {
    opacity: 1;
  }
}
</style>
