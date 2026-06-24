<template>
  <view class="my-works-page">
    <sc-nav-bar :title="$t('myWorks.title')">
      <template #right>
        <view class="my-works-page__publish" @tap="handlePublish">
          <text class="my-works-page__publish-text">{{ $t('myWorks.publishNew') }}</text>
        </view>
      </template>
    </sc-nav-bar>

    <view class="my-works-page__tabs">
      <view
        v-for="(tab, index) in tabs"
        :key="index"
        class="my-works-page__tab"
        :class="{ 'my-works-page__tab--active': currentTab === index }"
        @tap="currentTab = index"
      >
        <text class="my-works-page__tab-text" :class="{ 'my-works-page__tab-text--active': currentTab === index }">{{ tab }}</text>
      </view>
    </view>

    <scroll-view class="my-works-page__scroll" scroll-y @scrolltolower="onLoadMore">
      <view v-if="filteredList.length > 0" class="my-works-page__list">
        <view
          v-for="item in filteredList"
          :key="item.id"
          class="my-works-page__item"
        >
          <image class="my-works-page__cover" :src="item.cover" mode="aspectFill" />
          <view class="my-works-page__info">
            <text class="my-works-page__title">{{ item.title }}</text>
            <view class="my-works-page__meta">
              <view class="my-works-page__price-tag" :class="'my-works-page__price-tag--' + item.priceMode">
                <text class="my-works-page__price-tag-text">{{ getPriceLabel(item.priceMode) }}</text>
              </view>
              <text class="my-works-page__stat">{{ $t('myWorks.views') }} {{ item.views }}</text>
              <text class="my-works-page__stat">{{ $t('myWorks.downloads') }} {{ item.downloads }}</text>
            </view>
            <view class="my-works-page__actions">
              <view class="my-works-page__action" @tap="handleEdit(item)">
                <text class="my-works-page__action-text my-works-page__action-text--edit">{{ $t('myWorks.edit') }}</text>
              </view>
              <view v-if="item.status === 'published'" class="my-works-page__action" @tap="handleTakeDown(item)">
                <text class="my-works-page__action-text my-works-page__action-text--takedown">{{ $t('myWorks.takeDown') }}</text>
              </view>
              <view class="my-works-page__action" @tap="handleDelete(item)">
                <text class="my-works-page__action-text my-works-page__action-text--delete">{{ $t('myWorks.delete') }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <sc-empty v-else :text="$t('common.noData')" />

      <view class="my-works-page__footer">
        <text class="my-works-page__footer-text">{{ loadMoreText }}</text>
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
  t('myWorks.all'),
  t('myWorks.published'),
  t('myWorks.reviewing'),
  t('myWorks.offline')
])

const worksList = ref([
  { id: 1, cover: '/static/mock/asset1.jpg', title: '神舟飞船数字徽章', priceMode: 'free', views: 1280, downloads: 356, status: 'published' },
  { id: 2, cover: '/static/mock/asset2.jpg', title: '火星基地3D模型', priceMode: 'paid', views: 956, downloads: 128, status: 'published' },
  { id: 3, cover: '/static/mock/asset3.jpg', title: '嫦娥探月插画', priceMode: 'free', views: 742, downloads: 210, status: 'reviewing' },
  { id: 4, cover: '/static/mock/asset4.jpg', title: '北斗导航标识', priceMode: 'license', views: 2100, downloads: 89, status: 'published' },
  { id: 5, cover: '/static/mock/asset5.jpg', title: '天宫空间站全景', priceMode: 'paid', views: 456, downloads: 34, status: 'offline' },
  { id: 6, cover: '/static/mock/asset6.jpg', title: '长征火箭数字藏品', priceMode: 'free', views: 678, downloads: 190, status: 'published' }
])

const statusMap = ['all', 'published', 'reviewing', 'offline']

const filteredList = computed(() => {
  const status = statusMap[currentTab.value]
  if (status === 'all') return worksList.value
  return worksList.value.filter(item => item.status === status)
})

const loadMoreText = computed(() => {
  if (!hasMore.value) return t('common.noMore')
  return t('common.loading')
})

const getPriceLabel = (mode) => {
  const map = {
    free: t('myWorks.free'),
    paid: t('myWorks.paid'),
    license: t('myWorks.license')
  }
  return map[mode] || mode
}

const onLoadMore = () => {
  if (!hasMore.value) return
  page.value++
  if (page.value >= 3) {
    hasMore.value = false
  }
}

const handlePublish = () => {
  uni.navigateTo({ url: '/pages/marketplace/upload' })
}

const handleEdit = (item) => {
  uni.navigateTo({ url: `/pages/marketplace/upload?id=${item.id}` })
}

const handleTakeDown = (item) => {
  uni.showModal({
    title: '',
    content: t('myWorks.takeDownConfirm'),
    confirmText: t('common.confirm'),
    cancelText: t('common.cancel'),
    success: (res) => {
      if (res.confirm) {
        item.status = 'offline'
        uni.showToast({ title: t('common.success'), icon: 'none' })
      }
    }
  })
}

const handleDelete = (item) => {
  uni.showModal({
    title: '',
    content: t('myWorks.deleteConfirm'),
    confirmText: t('common.confirm'),
    cancelText: t('common.cancel'),
    confirmColor: '#ff5252',
    success: (res) => {
      if (res.confirm) {
        worksList.value = worksList.value.filter(w => w.id !== item.id)
        uni.showToast({ title: t('common.success'), icon: 'none' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.my-works-page {
  min-height: 100vh;
  background: #0a0e27;

  &__publish {
    padding: 8rpx 24rpx;
    border-radius: 28rpx;
    background: linear-gradient(135deg, #00d4ff, #7c4dff);

    &:active {
      transform: scale(0.95);
    }

    &-text {
      font-size: 24rpx;
      color: #ffffff;
      font-weight: 500;
    }
  }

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
    display: flex;
    background: #161b4a;
    border-radius: 24rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.1);
    overflow: hidden;
    margin-bottom: 24rpx;

    &:active {
      background: #1c2258;
    }
  }

  &__cover {
    width: 200rpx;
    height: 200rpx;
    flex-shrink: 0;
  }

  &__info {
    flex: 1;
    padding: 20rpx 24rpx;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
  }

  &__title {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 600;
    lines: 1;
    text-overflow: ellipsis;
    overflow: hidden;
    white-space: nowrap;
  }

  &__meta {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-top: 12rpx;
    flex-wrap: wrap;
  }

  &__price-tag {
    padding: 2rpx 12rpx;
    border-radius: 8rpx;

    &--free {
      background: rgba(0, 230, 118, 0.15);
      border: 1rpx solid rgba(0, 230, 118, 0.3);
    }

    &--paid {
      background: rgba(0, 212, 255, 0.15);
      border: 1rpx solid rgba(0, 212, 255, 0.3);
    }

    &--license {
      background: rgba(124, 77, 255, 0.15);
      border: 1rpx solid rgba(124, 77, 255, 0.3);
    }
  }

  &__price-tag-text {
    font-size: 20rpx;

    .my-works-page__price-tag--free & {
      color: #00e676;
    }

    .my-works-page__price-tag--paid & {
      color: #00d4ff;
    }

    .my-works-page__price-tag--license & {
      color: #b388ff;
    }
  }

  &__stat {
    font-size: 20rpx;
    color: #5a5e72;
  }

  &__actions {
    display: flex;
    gap: 16rpx;
    margin-top: 12rpx;
  }

  &__action {
    padding: 6rpx 16rpx;
    border-radius: 8rpx;
    background: rgba(255, 255, 255, 0.05);
    border: 1rpx solid rgba(255, 255, 255, 0.1);

    &:active {
      opacity: 0.7;
    }
  }

  &__action-text {
    font-size: 22rpx;

    &--edit {
      color: #00d4ff;
    }

    &--takedown {
      color: #ffab00;
    }

    &--delete {
      color: #ff5252;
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
