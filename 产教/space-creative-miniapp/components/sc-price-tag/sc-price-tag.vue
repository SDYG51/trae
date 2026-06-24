<template>
  <view class="sc-price-tag" :class="'sc-price-tag--' + mode">
    <text class="sc-price-tag__text">{{ label }}</text>
    <text v-if="mode !== 'free' && price > 0" class="sc-price-tag__price">¥{{ price }}</text>
  </view>
</template>

<script setup>
import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const props = defineProps({
  mode: { type: String, default: 'free' },
  price: { type: [Number, String], default: 0 }
})

const label = computed(() => {
  const map = {
    free: t('market.priceFree'),
    paid: t('market.pricePaid'),
    license: t('market.priceLicense')
  }
  return map[props.mode] || t('market.priceFree')
})
</script>

<style lang="scss" scoped>
.sc-price-tag {
  display: inline-flex;
  align-items: center;
  padding: 6rpx 16rpx;
  border-radius: 8rpx;
  gap: 6rpx;

  &--free {
    background: rgba(0, 230, 118, 0.15);
    border: 1rpx solid rgba(0, 230, 118, 0.3);

    .sc-price-tag__text {
      color: #00e676;
    }
  }

  &--paid {
    background: rgba(0, 212, 255, 0.15);
    border: 1rpx solid rgba(0, 212, 255, 0.3);

    .sc-price-tag__text {
      color: #00d4ff;
    }

    .sc-price-tag__price {
      color: #00d4ff;
    }
  }

  &--license {
    background: rgba(124, 77, 255, 0.15);
    border: 1rpx solid rgba(124, 77, 255, 0.3);

    .sc-price-tag__text {
      color: #7c4dff;
    }

    .sc-price-tag__price {
      color: #7c4dff;
    }
  }

  &__text {
    font-size: 22rpx;
    font-weight: 500;
  }

  &__price {
    font-size: 22rpx;
    font-weight: 700;
  }
}
</style>
