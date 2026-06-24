<template>
  <view class="sc-vote-bar" @tap="handleVote">
    <view class="sc-vote-bar__icon" :class="{ 'sc-vote-bar__icon--active': voted }">
      <view class="sc-vote-bar__icon-inner"></view>
    </view>
    <text class="sc-vote-bar__count">{{ displayCount }}</text>
    <text class="sc-vote-bar__label">{{ voted ? $t('challenge.voted') : $t('challenge.vote') }}</text>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  count: { type: [Number, String], default: 0 },
  isVoted: { type: Boolean, default: false }
})

const emit = defineEmits(['vote'])

const voted = ref(props.isVoted)
const voteCount = ref(Number(props.count))

const displayCount = computed(() => {
  return voteCount.value + ' ' + t('challenge.votes')
})

const handleVote = () => {
  if (voted.value) return
  voted.value = true
  voteCount.value += 1
  emit('vote', { voted: true, count: voteCount.value })
}
</script>

<style lang="scss" scoped>
.sc-vote-bar {
  display: inline-flex;
  align-items: center;
  gap: 12rpx;
  padding: 12rpx 24rpx;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 40rpx;
  border: 1rpx solid rgba(255, 255, 255, 0.08);
  transition: all 0.3s ease;

  &:active {
    transform: scale(0.95);
  }

  &__icon {
    width: 36rpx;
    height: 36rpx;
    border-radius: 50%;
    border: 3rpx solid #8b8fa3;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;

    &--active {
      border-color: #7c4dff;
      background: rgba(124, 77, 255, 0.2);
      animation: votePulse 0.4s ease;
    }

    &-inner {
      width: 16rpx;
      height: 16rpx;
      border-radius: 50%;
      background: transparent;
      transition: all 0.3s ease;
    }

    &--active &-inner {
      background: #7c4dff;
    }
  }

  &__count {
    font-size: 26rpx;
    color: #ffffff;
    font-weight: 500;
  }

  &__label {
    font-size: 24rpx;
    color: #8b8fa3;
  }
}

@keyframes votePulse {
  0% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.3);
  }
  100% {
    transform: scale(1);
  }
}
</style>
