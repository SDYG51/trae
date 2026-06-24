<template>
  <view class="templates-page">
    <sc-nav-bar :title="$t('workshop.templates')" />

    <scroll-view
      class="templates-page__scroll"
      scroll-y
      refresher-enabled
      :refresher-triggered="refreshing"
      @refresherrefresh="onRefresh"
      @scrolltolower="onLoadMore"
    >
      <view class="templates-page__search">
        <view class="templates-page__search-wrap">
          <view class="templates-page__search-icon"></view>
          <input
            class="templates-page__search-input"
            v-model="keyword"
            :placeholder="$t('common.search')"
            @confirm="handleSearch"
          />
        </view>
      </view>

      <scroll-view class="templates-page__category-scroll" scroll-x enhanced :show-scrollbar="false">
        <view class="templates-page__category-list">
          <view
            v-for="item in categoryList"
            :key="item.value"
            class="templates-page__category-item"
            :class="{ 'templates-page__category-item--active': currentCategory === item.value }"
            @tap="switchCategory(item.value)"
          >
            <text class="templates-page__category-text">{{ item.label }}</text>
          </view>
        </view>
      </scroll-view>

      <view v-if="templateList.length" class="templates-page__grid">
        <view
          v-for="item in templateList"
          :key="item.id"
          class="templates-page__grid-item"
        >
          <sc-template-card
            :cover="item.cover"
            :name="item.name"
            :category="item.category"
            :downloads="item.downloads"
            :template-id="item.id"
            @tap="showPreview(item)"
          />
        </view>
      </view>
      <sc-empty v-else :text="$t('common.noData')" />

      <view class="templates-page__footer">
        <text class="templates-page__footer-text">{{ loadMoreText }}</text>
      </view>
    </scroll-view>

    <view v-if="previewVisible" class="templates-page__preview-overlay" @tap="closePreview">
      <view class="templates-page__preview-modal" @tap.stop>
        <view class="templates-page__preview-close" @tap="closePreview"></view>
        <image class="templates-page__preview-img" :src="previewItem.cover" mode="aspectFit" />
        <view class="templates-page__preview-info">
          <text class="templates-page__preview-name">{{ previewItem.name }}</text>
          <view class="templates-page__preview-meta">
            <text class="templates-page__preview-category">{{ previewItem.category }}</text>
            <text class="templates-page__preview-downloads">{{ previewItem.downloads }} {{ $t('market.downloads') }}</text>
          </view>
        </view>
        <view class="templates-page__preview-action" @tap="useTemplate(previewItem)">
          <text class="templates-page__preview-action-text">{{ $t('workshop.applyTemplate') }}</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { getAssetList, getCategories } from '@/api/asset'

const { t } = useI18n()

const keyword = ref('')
const currentCategory = ref('all')
const templateList = ref([])
const refreshing = ref(false)
const page = ref(1)
const hasMore = ref(true)
const previewVisible = ref(false)
const previewItem = ref({})

const categoryList = computed(() => [
  { value: 'all', label: t('common.all') },
  { value: 'mission', label: t('workshop.templateMission') },
  { value: 'rocket', label: t('workshop.templateRocket') },
  { value: 'satellite', label: t('workshop.templateSatellite') },
  { value: 'astronaut', label: t('workshop.templateAstronaut') },
  { value: 'station', label: t('workshop.spaceStation') }
])

const loadMoreText = computed(() => {
  if (!hasMore.value) return t('common.noMore')
  return t('common.loading')
})

const loadTemplates = async (reset = false) => {
  if (reset) {
    page.value = 1
    hasMore.value = true
  }
  try {
    const res = await getAssetList({
      page: page.value,
      pageSize: 10,
      category: currentCategory.value === 'all' ? '' : currentCategory.value,
      keyword: keyword.value,
      type: 'template'
    })
    const list = res.list || []
    if (reset) {
      templateList.value = list
    } else {
      templateList.value = [...templateList.value, ...list]
    }
    if (list.length < 10) {
      hasMore.value = false
    }
  } catch (e) {
    if (reset) {
      templateList.value = []
    }
  }
}

loadTemplates(true)

const onRefresh = async () => {
  refreshing.value = true
  await loadTemplates(true)
  refreshing.value = false
}

const onLoadMore = () => {
  if (!hasMore.value) return
  page.value++
  loadTemplates()
}

const switchCategory = (value) => {
  currentCategory.value = value
  loadTemplates(true)
}

const handleSearch = () => {
  loadTemplates(true)
}

const showPreview = (item) => {
  previewItem.value = item
  previewVisible.value = true
}

const closePreview = () => {
  previewVisible.value = false
}

const useTemplate = (item) => {
  previewVisible.value = false
  uni.navigateTo({
    url: `/pages/workshop/editor?templateId=${item.id}`
  })
}
</script>

<style lang="scss" scoped>
.templates-page {
  min-height: 100vh;
  background: #0a0e27;

  &__scroll {
    height: calc(100vh - var(--window-top));
  }

  &__search {
    padding: 24rpx 24rpx 0;
  }

  &__search-wrap {
    display: flex;
    align-items: center;
    background: #161b4a;
    border-radius: 40rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.15);
    padding: 0 28rpx;
    height: 80rpx;
  }

  &__search-icon {
    width: 28rpx;
    height: 28rpx;
    border: 3rpx solid #8b8fa3;
    border-radius: 50%;
    margin-right: 16rpx;
    flex-shrink: 0;
    position: relative;

    &::after {
      content: '';
      position: absolute;
      bottom: -8rpx;
      right: -8rpx;
      width: 12rpx;
      height: 3rpx;
      background: #8b8fa3;
      transform: rotate(45deg);
    }
  }

  &__search-input {
    flex: 1;
    font-size: 28rpx;
    color: #ffffff;
    height: 80rpx;
  }

  &__category-scroll {
    width: 100%;
    margin-top: 24rpx;
  }

  &__category-list {
    display: flex;
    padding: 0 24rpx;
    gap: 16rpx;
  }

  &__category-item {
    flex-shrink: 0;
    padding: 12rpx 28rpx;
    border-radius: 28rpx;
    background: #161b4a;
    border: 2rpx solid rgba(255, 255, 255, 0.08);
    transition: all 0.3s;

    &--active {
      background: rgba(0, 212, 255, 0.15);
      border-color: #00d4ff;
    }
  }

  &__category-text {
    font-size: 26rpx;
    color: #8b8fa3;
  }

  &__category-item--active &__category-text {
    color: #00d4ff;
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
    padding: 24rpx;
    gap: 24rpx;
  }

  &__grid-item {
    width: calc(50% - 12rpx);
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

  &__preview-overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    z-index: 200;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 48rpx;
  }

  &__preview-modal {
    width: 100%;
    background: #161b4a;
    border-radius: 32rpx;
    overflow: hidden;
    position: relative;
    border: 2rpx solid rgba(0, 212, 255, 0.2);
  }

  &__preview-close {
    position: absolute;
    top: 24rpx;
    right: 24rpx;
    width: 48rpx;
    height: 48rpx;
    border-radius: 24rpx;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1;
    display: flex;
    align-items: center;
    justify-content: center;

    &::before,
    &::after {
      content: '';
      position: absolute;
      width: 24rpx;
      height: 3rpx;
      background: #ffffff;
    }

    &::before {
      transform: rotate(45deg);
    }

    &::after {
      transform: rotate(-45deg);
    }
  }

  &__preview-img {
    width: 100%;
    height: 500rpx;
  }

  &__preview-info {
    padding: 28rpx 32rpx;
  }

  &__preview-name {
    font-size: 32rpx;
    color: #ffffff;
    font-weight: 600;
    display: block;
    margin-bottom: 12rpx;
  }

  &__preview-meta {
    display: flex;
    align-items: center;
    gap: 20rpx;
  }

  &__preview-category {
    font-size: 24rpx;
    color: #00d4ff;
    background: rgba(0, 212, 255, 0.1);
    padding: 4rpx 16rpx;
    border-radius: 8rpx;
  }

  &__preview-downloads {
    font-size: 24rpx;
    color: #8b8fa3;
  }

  &__preview-action {
    margin: 0 32rpx 32rpx;
    height: 88rpx;
    border-radius: 44rpx;
    background: linear-gradient(135deg, #00d4ff, #7c4dff);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8rpx 32rpx rgba(0, 212, 255, 0.3);

    &:active {
      transform: scale(0.97);
    }

    &-text {
      font-size: 30rpx;
      color: #ffffff;
      font-weight: 600;
    }
  }
}
</style>
