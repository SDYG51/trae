<template>
  <view class="sc-challenge-card" @tap="handleTap">
    <view class="sc-challenge-card__cover">
      <image class="sc-challenge-card__cover-img" :src="cover" mode="aspectFill" />
      <view class="sc-challenge-card__status" :class="'sc-challenge-card__status--' + status">
        <text class="sc-challenge-card__status-text">{{ statusText }}</text>
      </view>
    </view>
    <view class="sc-challenge-card__info">
      <text class="sc-challenge-card__title">{{ title }}</text>
      <view class="sc-challenge-card__stats">
        <view class="sc-challenge-card__stat">
          <view class="sc-challenge-card__stat-icon sc-challenge-card__stat-icon--people"></view>
          <text class="sc-challenge-card__stat-text">{{ participants }} {{ $t('challenge.participants') }}</text>
        </view>
        <view class="sc-challenge-card__stat">
          <view class="sc-challenge-card__stat-icon sc-challenge-card__stat-icon--deadline"></view>
          <text class="sc-challenge-card__stat-text">{{ deadline }}</text>
        </view>
      </view>
      <view class="sc-challenge-card__prize" v-if="prize">
        <text class="sc-challenge-card__prize-label">{{ $t('challenge.prize') }}</text>
        <text class="sc-challenge-card__prize-value">¥{{ prize }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const props = defineProps({
  cover: { type: String, default: '' },
  title: { type: String, default: '' },
  status: { type: String, default: 'ongoing' },
  participants: { type: [Number, String], default: 0 },
  deadline: { type: String, default: '' },
  prize: { type: [Number, String], default: '' },
  challengeId: { type: [String, Number], default: '' }
})

const { t } = useI18n()

const statusText = computed(() => {
  const map = {
    ongoing: t('challenge.ongoing'),
    upcoming: t('challenge.upcoming'),
    ended: t('challenge.ended')
  }
  return map[props.status] || t('challenge.ongoing')
})

const handleTap = () => {
  uni.navigateTo({
    url: `/pages/challenge/detail?id=${props.challengeId}`
  })
}
</script>

<style lang="scss" scoped>
.sc-challenge-card {
  border-radius: 24rpx;
  overflow: hidden;
  background: #161b4a;
  border: 2rpx solid rgba(255, 255, 255, 0.08);

  &:active {
    transform: scale(0.98);
  }

  &__cover {
    position: relative;
    width: 100%;
    height: 300rpx;
    overflow: hidden;

    &-img {
      width: 100%;
      height: 100%;
    }
  }

  &__status {
    position: absolute;
    top: 16rpx;
    left: 16rpx;
    padding: 6rpx 20rpx;
    border-radius: 20rpx;
    backdrop-filter: blur(10rpx);

    &--ongoing {
      background: rgba(0, 230, 118, 0.2);
      border: 1rpx solid rgba(0, 230, 118, 0.4);
    }

    &--upcoming {
      background: rgba(255, 171, 0, 0.2);
      border: 1rpx solid rgba(255, 171, 0, 0.4);
    }

    &--ended {
      background: rgba(139, 143, 163, 0.2);
      border: 1rpx solid rgba(139, 143, 163, 0.4);
    }

    &-text {
      font-size: 22rpx;
      font-weight: 500;
    }
  }

  &__status--ongoing &__status-text {
    color: #00e676;
  }

  &__status--upcoming &__status-text {
    color: #ffab00;
  }

  &__status--ended &__status-text {
    color: #8b8fa3;
  }

  &__info {
    padding: 24rpx;
  }

  &__title {
    font-size: 30rpx;
    color: #ffffff;
    font-weight: 600;
    display: block;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__stats {
    display: flex;
    align-items: center;
    gap: 32rpx;
    margin-top: 16rpx;
  }

  &__stat {
    display: flex;
    align-items: center;

    &-icon {
      width: 24rpx;
      height: 24rpx;
      margin-right: 8rpx;

      &--people {
        background: rgba(0, 212, 255, 0.3);
        border-radius: 50%;
        position: relative;

        &::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 12rpx;
          height: 12rpx;
          background: #00d4ff;
          border-radius: 50%;
        }
      }

      &--deadline {
        border: 3rpx solid #7c4dff;
        border-radius: 50%;
        position: relative;

        &::after {
          content: '';
          position: absolute;
          top: 4rpx;
          left: 50%;
          transform: translateX(-50%);
          width: 2rpx;
          height: 8rpx;
          background: #7c4dff;
        }
      }
    }

    &-text {
      font-size: 22rpx;
      color: #8b8fa3;
    }
  }

  &__prize {
    display: flex;
    align-items: center;
    margin-top: 16rpx;
    padding: 12rpx 20rpx;
    background: linear-gradient(135deg, rgba(124, 77, 255, 0.1), rgba(0, 212, 255, 0.1));
    border-radius: 12rpx;
    border: 1rpx solid rgba(124, 77, 255, 0.2);

    &-label {
      font-size: 22rpx;
      color: #8b8fa3;
      margin-right: 12rpx;
    }

    &-value {
      font-size: 32rpx;
      color: #7c4dff;
      font-weight: 700;
    }
  }
}
</style>
