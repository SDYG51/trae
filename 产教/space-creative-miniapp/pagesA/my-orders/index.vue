<template>
  <view class="my-orders-page">
    <sc-nav-bar :title="$t('myOrders.title')" />

    <view class="my-orders-page__tabs">
      <view
        v-for="(tab, index) in tabs"
        :key="index"
        class="my-orders-page__tab"
        :class="{ 'my-orders-page__tab--active': currentTab === index }"
        @tap="currentTab = index"
      >
        <text class="my-orders-page__tab-text" :class="{ 'my-orders-page__tab-text--active': currentTab === index }">{{ tab }}</text>
      </view>
    </view>

    <scroll-view class="my-orders-page__scroll" scroll-y @scrolltolower="onLoadMore">
      <view v-if="filteredList.length > 0" class="my-orders-page__list">
        <view
          v-for="item in filteredList"
          :key="item.id"
          class="my-orders-page__item"
        >
          <view class="my-orders-page__item-header">
            <text class="my-orders-page__order-no">{{ $t('myOrders.orderNo') }}: {{ item.orderNo }}</text>
            <view class="my-orders-page__status-tag" :class="'my-orders-page__status-tag--' + item.status">
              <text class="my-orders-page__status-text">{{ getStatusLabel(item.status) }}</text>
            </view>
          </view>

          <view class="my-orders-page__item-body">
            <image class="my-orders-page__item-cover" :src="item.cover" mode="aspectFill" />
            <view class="my-orders-page__item-info">
              <text class="my-orders-page__item-title">{{ item.title }}</text>
              <text class="my-orders-page__item-author">{{ item.author }}</text>
              <view class="my-orders-page__item-bottom">
                <text class="my-orders-page__item-amount">{{ $t('profile.currency') }}{{ item.amount }}</text>
                <text class="my-orders-page__item-time">{{ item.time }}</text>
              </view>
            </view>
          </view>

          <view class="my-orders-page__item-actions">
            <view v-if="item.status === 'pending'" class="my-orders-page__btn my-orders-page__btn--primary" @tap="handlePay(item)">
              <text class="my-orders-page__btn-text my-orders-page__btn-text--primary">{{ $t('myOrders.pay') }}</text>
            </view>
            <view class="my-orders-page__btn my-orders-page__btn--default" @tap="handleViewDetail(item)">
              <text class="my-orders-page__btn-text">{{ $t('myOrders.viewDetail') }}</text>
            </view>
            <view v-if="item.status === 'completed'" class="my-orders-page__btn my-orders-page__btn--warn" @tap="handleRefund(item)">
              <text class="my-orders-page__btn-text my-orders-page__btn-text--warn">{{ $t('myOrders.refund') }}</text>
            </view>
          </view>
        </view>
      </view>

      <sc-empty v-else :text="$t('common.noData')" />

      <view class="my-orders-page__footer">
        <text class="my-orders-page__footer-text">{{ loadMoreText }}</text>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const currentTab = ref(0)
const page = ref(1)
const hasMore = ref(true)

const tabs = computed(() => [
  t('myOrders.all'),
  t('myOrders.pending'),
  t('myOrders.completed'),
  t('myOrders.refunded')
])

const ordersList = ref([
  { id: 1, orderNo: 'SC20260601001', cover: '/static/mock/asset1.jpg', title: '神舟飞船数字徽章', author: '航天设计师A', amount: 0, status: 'completed', time: '2026-06-01 14:30' },
  { id: 2, orderNo: 'SC20260601002', cover: '/static/mock/asset2.jpg', title: '火星基地3D模型', author: '星际工作室', amount: 29.9, status: 'pending', time: '2026-06-01 16:20' },
  { id: 3, orderNo: 'SC20260531003', cover: '/static/mock/asset4.jpg', title: '北斗导航标识', author: '星辰设计', amount: 99, status: 'completed', time: '2026-05-31 10:15' },
  { id: 4, orderNo: 'SC20260530004', cover: '/static/mock/asset5.jpg', title: '天宫空间站全景', author: '宇宙画师', amount: 19.9, status: 'refunded', time: '2026-05-30 09:45' },
  { id: 5, orderNo: 'SC20260529005', cover: '/static/mock/asset7.jpg', title: '太空行走3D场景', author: '深空视觉', amount: 199, status: 'pending', time: '2026-05-29 20:00' }
])

const statusMap = ['all', 'pending', 'completed', 'refunded']

const filteredList = computed(() => {
  const status = statusMap[currentTab.value]
  if (status === 'all') return ordersList.value
  return ordersList.value.filter(item => item.status === status)
})

const loadMoreText = computed(() => {
  if (!hasMore.value) return t('common.noMore')
  return t('common.loading')
})

const getStatusLabel = (status) => {
  const map = {
    pending: t('myOrders.pending'),
    completed: t('myOrders.completed'),
    refunded: t('myOrders.refunded')
  }
  return map[status] || status
}

const onLoadMore = () => {
  if (!hasMore.value) return
  page.value++
  if (page.value >= 3) {
    hasMore.value = false
  }
}

const handlePay = (item) => {
  uni.showToast({ title: t('myOrders.pay'), icon: 'none' })
}

const handleViewDetail = (item) => {
  uni.navigateTo({ url: `/pages/marketplace/detail?id=${item.id}` })
}

const handleRefund = (item) => {
  uni.showModal({
    title: '',
    content: t('myOrders.refundConfirm'),
    confirmText: t('common.confirm'),
    cancelText: t('common.cancel'),
    confirmColor: '#ffab00',
    success: (res) => {
      if (res.confirm) {
        item.status = 'refunded'
        uni.showToast({ title: t('common.success'), icon: 'none' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.my-orders-page {
  min-height: 100vh;
  background: #0a0e27;

  &__tabs {
    display: flex;
    padding: 0 32rpx;
    margin-bottom: 24rpx;
    gap: 16rpx;
  }

  &__tab {
    padding: 12rpx 32rpx;
    border-radius: 32rpx;
    background: rgba(255, 255, 255, 0.05);
    border: 2rpx solid rgba(255, 255, 255, 0.08);

    &--active {
      background: rgba(0, 212, 255, 0.15);
      border-color: rgba(0, 212, 255, 0.4);
    }
  }

  &__tab-text {
    font-size: 26rpx;
    color: #8b8fa3;

    &--active {
      color: #00d4ff;
      font-weight: 500;
    }
  }

  &__scroll {
    height: calc(100vh - var(--window-top) - 80rpx);
  }

  &__list {
    padding: 0 32rpx;
  }

  &__item {
    background: #161b4a;
    border-radius: 24rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.1);
    overflow: hidden;
    margin-bottom: 24rpx;
  }

  &__item-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20rpx 24rpx;
    border-bottom: 2rpx solid rgba(255, 255, 255, 0.06);
  }

  &__order-no {
    font-size: 22rpx;
    color: #5a5e72;
  }

  &__status-tag {
    padding: 4rpx 16rpx;
    border-radius: 16rpx;

    &--pending {
      background: rgba(255, 171, 0, 0.15);
      border: 1rpx solid rgba(255, 171, 0, 0.3);
    }

    &--completed {
      background: rgba(0, 230, 118, 0.15);
      border: 1rpx solid rgba(0, 230, 118, 0.3);
    }

    &--refunded {
      background: rgba(255, 82, 82, 0.15);
      border: 1rpx solid rgba(255, 82, 82, 0.3);
    }
  }

  &__status-text {
    font-size: 22rpx;

    .my-orders-page__status-tag--pending & {
      color: #ffab00;
    }

    .my-orders-page__status-tag--completed & {
      color: #00e676;
    }

    .my-orders-page__status-tag--refunded & {
      color: #ff5252;
    }
  }

  &__item-body {
    display: flex;
    padding: 20rpx 24rpx;
  }

  &__item-cover {
    width: 140rpx;
    height: 140rpx;
    border-radius: 16rpx;
    flex-shrink: 0;
  }

  &__item-info {
    flex: 1;
    margin-left: 20rpx;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  &__item-title {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 600;
    lines: 1;
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
  }

  &__item-author {
    font-size: 24rpx;
    color: #8b8fa3;
    margin-top: 8rpx;
  }

  &__item-bottom {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-top: 8rpx;
  }

  &__item-amount {
    font-size: 30rpx;
    color: #00d4ff;
    font-weight: 700;
  }

  &__item-time {
    font-size: 22rpx;
    color: #5a5e72;
  }

  &__item-actions {
    display: flex;
    justify-content: flex-end;
    gap: 16rpx;
    padding: 16rpx 24rpx 20rpx;
    border-top: 2rpx solid rgba(255, 255, 255, 0.06);
  }

  &__btn {
    padding: 10rpx 28rpx;
    border-radius: 28rpx;

    &:active {
      opacity: 0.7;
    }

    &--primary {
      background: linear-gradient(135deg, #00d4ff, #7c4dff);
    }

    &--default {
      background: rgba(255, 255, 255, 0.05);
      border: 1rpx solid rgba(255, 255, 255, 0.15);
    }

    &--warn {
      background: rgba(255, 171, 0, 0.1);
      border: 1rpx solid rgba(255, 171, 0, 0.3);
    }
  }

  &__btn-text {
    font-size: 24rpx;
    color: #8b8fa3;

    &--primary {
      color: #ffffff;
      font-weight: 500;
    }

    &--warn {
      color: #ffab00;
    }
  }

  &__footer {
    padding: 32rpx 0 48rpx;
    display: flex;
    justify-content: center;

    &-text {
      font-size: 24rpx;
      color: #5a5e72;
    }
  }
}
</style>
