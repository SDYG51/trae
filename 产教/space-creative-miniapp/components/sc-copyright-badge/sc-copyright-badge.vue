<template>
  <view class="sc-copyright-badge" :class="'sc-copyright-badge--' + status" @tap="handleTap">
    <view class="sc-copyright-badge__dot"></view>
    <text class="sc-copyright-badge__text">{{ statusLabel }}</text>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  status: { type: String, default: 'none' },
  certId: { type: [String, Number], default: '' }
})

const emit = defineEmits(['tap'])

const statusLabel = computed(() => {
  const map = {
    certified: t('copyright.certified'),
    monitoring: t('copyright.monitoring'),
    none: t('copyright.certifyNow')
  }
  return map[props.status] || t('copyright.certifyNow')
})

const handleTap = () => {
  emit('tap', { status: props.status, certId: props.certId })
  if (props.certId) {
    uni.navigateTo({
      url: `/pages/copyright/detail?id=${props.certId}`
    })
  }
}
</script>

<style lang="scss" scoped>
.sc-copyright-badge {
  display: inline-flex;
  align-items: center;
  gap: 8rpx;
  padding: 4rpx 14rpx;
  border-radius: 6rpx;

  &--certified {
    background: rgba(0, 230, 118, 0.12);
    border: 1rpx solid rgba(0, 230, 118, 0.25);

    .sc-copyright-badge__dot {
      background: #00e676;
      box-shadow: 0 0 8rpx rgba(0, 230, 118, 0.5);
    }

    .sc-copyright-badge__text {
      color: #00e676;
    }
  }

  &--monitoring {
    background: rgba(0, 212, 255, 0.12);
    border: 1rpx solid rgba(0, 212, 255, 0.25);

    .sc-copyright-badge__dot {
      background: #00d4ff;
      box-shadow: 0 0 8rpx rgba(0, 212, 255, 0.5);
      animation: monitorPulse 2s ease-in-out infinite;
    }

    .sc-copyright-badge__text {
      color: #00d4ff;
    }
  }

  &--none {
    background: rgba(139, 143, 163, 0.12);
    border: 1rpx solid rgba(139, 143, 163, 0.25);

    .sc-copyright-badge__dot {
      background: #8b8fa3;
    }

    .sc-copyright-badge__text {
      color: #8b8fa3;
    }
  }

  &__dot {
    width: 12rpx;
    height: 12rpx;
    border-radius: 50%;
    flex-shrink: 0;
  }

  &__text {
    font-size: 20rpx;
    font-weight: 500;
    white-space: nowrap;
  }
}

@keyframes monitorPulse {
  0%, 100% {
    opacity: 1;
  }
  50% {
    opacity: 0.4;
  }
}
</style>
