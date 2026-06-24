<template>
  <view class="sc-template-card" @tap="handleTap">
    <view class="sc-template-card__border">
      <view class="sc-template-card__cover">
        <image class="sc-template-card__cover-img" :src="cover" mode="aspectFill" />
      </view>
      <view class="sc-template-card__info">
        <text class="sc-template-card__name">{{ name }}</text>
        <view class="sc-template-card__meta">
          <text class="sc-template-card__category">{{ category }}</text>
          <view class="sc-template-card__downloads">
            <view class="sc-template-card__downloads-icon"></view>
            <text class="sc-template-card__downloads-text">{{ downloads }}</text>
          </view>
        </view>
        <view class="sc-template-card__action">
          <text class="sc-template-card__action-text">{{ $t('workshop.applyTemplate') }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  cover: { type: String, default: '' },
  name: { type: String, default: '' },
  category: { type: String, default: '' },
  downloads: { type: [Number, String], default: 0 },
  templateId: { type: [String, Number], default: '' }
})

const handleTap = () => {
  uni.$emit('useTemplate', { templateId: props.templateId })
}
</script>

<style lang="scss" scoped>
.sc-template-card {
  border-radius: 24rpx;
  overflow: hidden;
  position: relative;
  background: linear-gradient(135deg, rgba(0, 212, 255, 0.3), rgba(124, 77, 255, 0.3));
  padding: 2rpx;

  &__border {
    border-radius: 22rpx;
    overflow: hidden;
    background: #161b4a;
  }

  &__cover {
    width: 100%;
    height: 280rpx;
    overflow: hidden;

    &-img {
      width: 100%;
      height: 100%;
    }
  }

  &__info {
    padding: 20rpx 24rpx 24rpx;
  }

  &__name {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 12rpx;
  }

  &__category {
    font-size: 22rpx;
    color: #00d4ff;
    background: rgba(0, 212, 255, 0.1);
    padding: 4rpx 16rpx;
    border-radius: 8rpx;
  }

  &__downloads {
    display: flex;
    align-items: center;

    &-icon {
      width: 24rpx;
      height: 24rpx;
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
        width: 20rpx;
        height: 3rpx;
        background: #8b8fa3;
        transform: rotate(-45deg);
      }
    }

    &-text {
      font-size: 22rpx;
      color: #8b8fa3;
      margin-left: 8rpx;
    }
  }

  &__action {
    margin-top: 20rpx;
    height: 64rpx;
    border-radius: 12rpx;
    background: linear-gradient(135deg, #00d4ff, #7c4dff);
    display: flex;
    align-items: center;
    justify-content: center;

    &-text {
      font-size: 26rpx;
      color: #ffffff;
      font-weight: 500;
    }
  }
}
</style>
