<template>
  <view class="sc-asset-card" @tap="handleTap">
    <view class="sc-asset-card__glow"></view>
    <view class="sc-asset-card__cover">
      <image class="sc-asset-card__cover-img" :src="cover" mode="aspectFill" />
      <view class="sc-asset-card__price-wrap">
        <sc-price-tag :mode="priceMode" :price="price" />
      </view>
    </view>
    <view class="sc-asset-card__info">
      <text class="sc-asset-card__title">{{ title }}</text>
      <view class="sc-asset-card__meta">
        <text class="sc-asset-card__author">{{ author }}</text>
        <view class="sc-asset-card__likes">
          <view class="sc-asset-card__likes-icon"></view>
          <text class="sc-asset-card__likes-text">{{ likes }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  cover: { type: String, default: '' },
  title: { type: String, default: '' },
  author: { type: String, default: '' },
  priceMode: { type: String, default: 'free' },
  price: { type: [Number, String], default: 0 },
  likes: { type: [Number, String], default: 0 },
  assetId: { type: [String, Number], default: '' }
})

const handleTap = () => {
  uni.navigateTo({
    url: `/pages/market/detail?id=${props.assetId}`
  })
}
</script>

<style lang="scss" scoped>
.sc-asset-card {
  position: relative;
  border-radius: 24rpx;
  overflow: hidden;
  background: #161b4a;
  border: 2rpx solid rgba(0, 212, 255, 0.15);
  transition: all 0.3s ease;

  &:active {
    transform: scale(0.97);
    border-color: rgba(0, 212, 255, 0.4);
  }

  &__glow {
    position: absolute;
    top: -2rpx;
    left: -2rpx;
    right: -2rpx;
    bottom: -2rpx;
    border-radius: 26rpx;
    background: linear-gradient(135deg, rgba(0, 212, 255, 0.2), rgba(124, 77, 255, 0.2));
    z-index: -1;
    opacity: 0;
    transition: opacity 0.3s ease;
  }

  &:active &__glow {
    opacity: 1;
  }

  &__cover {
    position: relative;
    width: 100%;
    height: 320rpx;
    overflow: hidden;

    &-img {
      width: 100%;
      height: 100%;
    }
  }

  &__price-wrap {
    position: absolute;
    top: 16rpx;
    right: 16rpx;
  }

  &__info {
    padding: 20rpx 24rpx 24rpx;
  }

  &__title {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    display: block;
  }

  &__meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 12rpx;
  }

  &__author {
    font-size: 22rpx;
    color: #8b8fa3;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__likes {
    display: flex;
    align-items: center;
    margin-left: 16rpx;

    &-icon {
      width: 24rpx;
      height: 24rpx;
      background: linear-gradient(135deg, #ff5252, #ff1744);
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
    }

    &-text {
      font-size: 22rpx;
      color: #8b8fa3;
      margin-left: 6rpx;
    }
  }
}
</style>
