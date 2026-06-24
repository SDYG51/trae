<template>
  <view class="detail-page">
    <sc-nav-bar :title="$t('common.preview')">
      <template #right>
        <view class="detail-page__share-btn" @tap="handleShare">
          <view class="detail-page__share-icon"></view>
        </view>
      </template>
    </sc-nav-bar>

    <scroll-view class="detail-page__scroll" scroll-y>
      <view class="detail-page__preview">
        <image v-if="detail.category !== 'model'" class="detail-page__preview-img" :src="detail.cover" mode="aspectFill" />
        <sc-3d-viewer v-else :model-url="detail.modelUrl" canvas-id="detail-3d-canvas" />
      </view>

      <view class="detail-page__info">
        <text class="detail-page__title">{{ detail.title }}</text>

        <view class="detail-page__author">
          <image class="detail-page__author-avatar" :src="detail.authorAvatar" mode="aspectFill" />
          <view class="detail-page__author-info">
            <text class="detail-page__author-name">{{ detail.author }}</text>
            <view class="detail-page__author-role">
              <text class="detail-page__author-role-text">{{ detail.authorRole }}</text>
            </view>
          </view>
        </view>

        <view class="detail-page__price-row">
          <sc-price-tag :mode="detail.priceMode" :price="detail.price" />
        </view>

        <text class="detail-page__desc">{{ detail.description }}</text>

        <view v-if="detail.tags && detail.tags.length" class="detail-page__tags">
          <view v-for="tag in detail.tags" :key="tag" class="detail-page__tag">
            <text class="detail-page__tag-text">{{ tag }}</text>
          </view>
        </view>

        <view class="detail-page__stats">
          <view class="detail-page__stat">
            <view class="detail-page__stat-icon detail-page__stat-icon--view"></view>
            <text class="detail-page__stat-text">{{ detail.views }}</text>
          </view>
          <view class="detail-page__stat">
            <view class="detail-page__stat-icon detail-page__stat-icon--download"></view>
            <text class="detail-page__stat-text">{{ detail.downloads }}</text>
          </view>
          <view class="detail-page__stat">
            <view class="detail-page__stat-icon detail-page__stat-icon--like"></view>
            <text class="detail-page__stat-text">{{ detail.likes }}</text>
          </view>
        </view>
      </view>

      <view class="detail-page__actions">
        <view class="detail-page__action-btns">
          <view
            v-if="detail.priceMode === 'free'"
            class="detail-page__action-btn detail-page__action-btn--free"
            @tap="handleFreeDownload"
          >
            <text class="detail-page__action-btn-text">{{ $t('market.freeDownload') }}</text>
          </view>
          <view
            v-else-if="detail.priceMode === 'paid'"
            class="detail-page__action-btn detail-page__action-btn--paid"
            @tap="handleBuy"
          >
            <text class="detail-page__action-btn-text">{{ $t('market.buy') }}</text>
          </view>
          <view
            v-else-if="detail.priceMode === 'license'"
            class="detail-page__action-btn detail-page__action-btn--license"
            @tap="handleLicense"
          >
            <text class="detail-page__action-btn-text">{{ $t('market.contactLicense') }}</text>
          </view>
        </view>

        <view class="detail-page__action-icons">
          <view class="detail-page__action-icon" :class="{ 'detail-page__action-icon--active': isLiked }" @tap="toggleLike">
            <view class="detail-page__heart-icon"></view>
            <text class="detail-page__action-icon-text">{{ $t('market.likes') }}</text>
          </view>
          <view class="detail-page__action-icon" :class="{ 'detail-page__action-icon--active': isFavorited }" @tap="toggleFavorite">
            <view class="detail-page__star-icon"></view>
            <text class="detail-page__action-icon-text">{{ $t('profile.myFavorites') }}</text>
          </view>
        </view>
      </view>

      <view class="detail-page__copyright">
        <view class="detail-page__copyright-title">
          <text class="detail-page__copyright-title-text">{{ $t('copyright.title') }}</text>
        </view>
        <view class="detail-page__copyright-row">
          <sc-copyright-badge :status="detail.copyrightStatus" :cert-id="detail.certId" @tap="onCopyrightTap" />
          <text v-if="detail.copyrightStatus === 'certified'" class="detail-page__copyright-link" @tap="viewCertDetail">
            {{ $t('copyright.chainInfo') }} >
          </text>
        </view>
      </view>

      <view class="detail-page__related">
        <view class="detail-page__related-header">
          <text class="detail-page__related-title">{{ $t('market.relatedWorks') }}</text>
        </view>
        <scroll-view class="detail-page__related-scroll" scroll-x enhanced :show-scrollbar="false">
          <view class="detail-page__related-list">
            <view v-for="item in relatedList" :key="item.id" class="detail-page__related-item">
              <sc-asset-card
                :cover="item.cover"
                :title="item.title"
                :author="item.author"
                :price-mode="item.priceMode"
                :price="item.price"
                :likes="item.likes"
                :asset-id="item.id"
              />
            </view>
          </view>
        </scroll-view>
      </view>

      <view class="detail-page__bottom-space"></view>
    </scroll-view>

    <view v-if="showBuyModal" class="detail-page__modal-mask" @tap="closeBuyModal">
      <view class="detail-page__modal" @tap.stop>
        <view class="detail-page__modal-header">
          <text class="detail-page__modal-title">{{ $t('market.buy') }}</text>
          <view class="detail-page__modal-close" @tap="closeBuyModal">
            <view class="detail-page__modal-close-icon"></view>
          </view>
        </view>
        <view class="detail-page__modal-body">
          <view class="detail-page__modal-info">
            <image class="detail-page__modal-cover" :src="detail.cover" mode="aspectFill" />
            <view class="detail-page__modal-detail">
              <text class="detail-page__modal-name">{{ detail.title }}</text>
              <sc-price-tag :mode="detail.priceMode" :price="detail.price" />
            </view>
          </view>
          <view class="detail-page__modal-pay">
            <text class="detail-page__modal-pay-label">支付方式</text>
            <view class="detail-page__modal-pay-options">
              <view
                v-for="pay in payMethods"
                :key="pay.value"
                class="detail-page__modal-pay-option"
                :class="{ 'detail-page__modal-pay-option--active': selectedPay === pay.value }"
                @tap="selectedPay = pay.value"
              >
                <view class="detail-page__modal-pay-radio">
                  <view v-if="selectedPay === pay.value" class="detail-page__modal-pay-radio-inner"></view>
                </view>
                <text class="detail-page__modal-pay-text">{{ pay.label }}</text>
              </view>
            </view>
          </view>
        </view>
        <view class="detail-page__modal-footer">
          <view class="detail-page__modal-confirm" @tap="confirmBuy">
            <text class="detail-page__modal-confirm-text">确认支付 ¥{{ detail.price }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { getAssetDetail, buyAsset, likeAsset, getRecommendList } from '@/api/asset'

const { t } = useI18n()

const detail = ref({
  id: '',
  title: '',
  cover: '',
  modelUrl: '',
  category: '',
  author: '',
  authorAvatar: '',
  authorRole: '',
  priceMode: 'free',
  price: 0,
  description: '',
  tags: [],
  views: 0,
  downloads: 0,
  likes: 0,
  copyrightStatus: 'none',
  certId: ''
})

const isLiked = ref(false)
const isFavorited = ref(false)
const relatedList = ref([])
const showBuyModal = ref(false)
const selectedPay = ref('wechat')

const payMethods = [
  { value: 'wechat', label: '微信支付' },
  { value: 'alipay', label: '支付宝' }
]

const mockDetail = {
  id: '1',
  title: '星际穿越概念图',
  cover: '/static/mock/asset1.png',
  modelUrl: '',
  category: 'image',
  author: '宇宙画师',
  authorAvatar: '/static/mock/avatar1.png',
  authorRole: '设计师',
  priceMode: 'paid',
  price: 29.9,
  description: '灵感来源于星际穿越电影中的黑洞场景，结合航天元素创作的数字艺术作品。高分辨率数字图片，适用于海报、壁纸等场景。',
  tags: ['星际', '概念图', '航天', '黑洞'],
  views: 1280,
  downloads: 356,
  likes: 128,
  copyrightStatus: 'certified',
  certId: 'cert_001'
}

const mockRelated = [
  { id: 2, cover: '/static/mock/asset2.png', title: '空间站3D模型', author: '航天建模师', priceMode: 'paid', price: 29.9, likes: 256 },
  { id: 5, cover: '/static/mock/asset5.png', title: '月球表面纹理', author: '星际画师', priceMode: 'license', price: 99, likes: 67 },
  { id: 8, cover: '/static/mock/asset8.png', title: '银河系全景图', author: '深空摄影', priceMode: 'paid', price: 19.9, likes: 423 },
  { id: 6, cover: '/static/mock/asset6.png', title: '宇航员角色模型', author: '3D宇宙', priceMode: 'paid', price: 49.9, likes: 198 }
]

const loadDetail = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = currentPage.options?.id || currentPage.$page?.options?.id

  try {
    const res = await getAssetDetail(id)
    detail.value = res
  } catch (e) {
    detail.value = mockDetail
  }
}

const loadRelated = async () => {
  try {
    const res = await getRecommendList({ pageSize: 4 })
    relatedList.value = res.list || []
  } catch (e) {
    relatedList.value = mockRelated
  }
}

const toggleLike = async () => {
  try {
    await likeAsset(detail.value.id)
    isLiked.value = !isLiked.value
    detail.value.likes += isLiked.value ? 1 : -1
  } catch (e) {
    isLiked.value = !isLiked.value
    detail.value.likes += isLiked.value ? 1 : -1
  }
}

const toggleFavorite = () => {
  isFavorited.value = !isFavorited.value
  uni.showToast({
    title: isFavorited.value ? '已收藏' : '已取消收藏',
    icon: 'none'
  })
}

const handleFreeDownload = () => {
  uni.showToast({ title: t('common.success'), icon: 'success' })
}

const handleBuy = () => {
  showBuyModal.value = true
}

const handleLicense = () => {
  uni.showToast({ title: '已发送授权咨询', icon: 'none' })
}

const closeBuyModal = () => {
  showBuyModal.value = false
}

const confirmBuy = async () => {
  try {
    await buyAsset(detail.value.id)
    uni.showToast({ title: t('common.success'), icon: 'success' })
    showBuyModal.value = false
  } catch (e) {
    uni.showToast({ title: t('common.fail'), icon: 'none' })
  }
}

const handleShare = () => {
  uni.showShareMenu({ withShareTicket: true })
}

const onCopyrightTap = (e) => {
  if (e.status === 'none') {
    uni.navigateTo({ url: '/pages/copyright/index' })
  }
}

const viewCertDetail = () => {
  if (detail.value.certId) {
    uni.navigateTo({ url: `/pages/copyright/detail?id=${detail.value.certId}` })
  }
}

loadDetail()
loadRelated()
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  background: #0a0e27;

  &__scroll {
    height: calc(100vh - var(--window-top));
  }

  &__share-btn {
    width: 56rpx;
    height: 56rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__share-icon {
    width: 28rpx;
    height: 28rpx;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 50%;
      width: 12rpx;
      height: 12rpx;
      border: 3rpx solid #ffffff;
      border-radius: 50%;
      transform: translateX(-50%);
    }

    &::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 0;
      width: 28rpx;
      height: 16rpx;
      border: 3rpx solid #ffffff;
      border-radius: 4rpx 4rpx 8rpx 8rpx;
    }
  }

  &__preview {
    width: 100%;
    height: 560rpx;
    overflow: hidden;
  }

  &__preview-img {
    width: 100%;
    height: 100%;
  }

  &__info {
    padding: 32rpx 24rpx;
  }

  &__title {
    font-size: 36rpx;
    color: #ffffff;
    font-weight: 700;
    display: block;
    margin-bottom: 24rpx;
  }

  &__author {
    display: flex;
    align-items: center;
    margin-bottom: 24rpx;
  }

  &__author-avatar {
    width: 72rpx;
    height: 72rpx;
    border-radius: 50%;
    border: 2rpx solid rgba(0, 212, 255, 0.3);
    margin-right: 20rpx;
    flex-shrink: 0;
  }

  &__author-info {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }

  &__author-name {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
  }

  &__author-role {
    padding: 4rpx 12rpx;
    background: rgba(124, 77, 255, 0.15);
    border: 1rpx solid rgba(124, 77, 255, 0.3);
    border-radius: 6rpx;
  }

  &__author-role-text {
    font-size: 20rpx;
    color: #7c4dff;
  }

  &__price-row {
    margin-bottom: 24rpx;
  }

  &__desc {
    font-size: 28rpx;
    color: #8b8fa3;
    line-height: 44rpx;
    display: block;
    margin-bottom: 24rpx;
  }

  &__tags {
    display: flex;
    flex-wrap: wrap;
    gap: 12rpx;
    margin-bottom: 24rpx;
  }

  &__tag {
    padding: 8rpx 20rpx;
    background: rgba(0, 212, 255, 0.08);
    border: 1rpx solid rgba(0, 212, 255, 0.2);
    border-radius: 8rpx;
  }

  &__tag-text {
    font-size: 22rpx;
    color: #00d4ff;
  }

  &__stats {
    display: flex;
    gap: 40rpx;
    padding: 24rpx 0;
    border-top: 2rpx solid rgba(255, 255, 255, 0.06);
  }

  &__stat {
    display: flex;
    align-items: center;
    gap: 8rpx;
  }

  &__stat-icon {
    width: 28rpx;
    height: 28rpx;

    &--view {
      background: transparent;
      border: 3rpx solid #8b8fa3;
      border-radius: 50%;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        width: 10rpx;
        height: 10rpx;
        border-radius: 50%;
        background: #8b8fa3;
        transform: translate(-50%, -50%);
      }
    }

    &--download {
      border-left: 3rpx solid #8b8fa3;
      border-bottom: 3rpx solid #8b8fa3;
      width: 20rpx;
      height: 20rpx;
      transform: rotate(-45deg);
      margin: 4rpx;
    }

    &--like {
      background: linear-gradient(135deg, #ff5252, #ff1744);
      border-radius: 50% 50% 50% 0;
      transform: rotate(-45deg);
      width: 24rpx;
      height: 24rpx;
      margin: 2rpx;
    }
  }

  &__stat-text {
    font-size: 24rpx;
    color: #8b8fa3;
  }

  &__actions {
    padding: 0 24rpx 32rpx;
  }

  &__action-btns {
    margin-bottom: 24rpx;
  }

  &__action-btn {
    height: 88rpx;
    border-radius: 44rpx;
    display: flex;
    align-items: center;
    justify-content: center;

    &--free {
      background: linear-gradient(135deg, #00e676, #00c853);
      box-shadow: 0 8rpx 24rpx rgba(0, 230, 118, 0.3);
    }

    &--paid {
      background: linear-gradient(135deg, #00d4ff, #0091ea);
      box-shadow: 0 8rpx 24rpx rgba(0, 212, 255, 0.3);
    }

    &--license {
      background: linear-gradient(135deg, #7c4dff, #651fff);
      box-shadow: 0 8rpx 24rpx rgba(124, 77, 255, 0.3);
    }

    &:active {
      transform: scale(0.97);
    }
  }

  &__action-btn-text {
    font-size: 32rpx;
    color: #ffffff;
    font-weight: 700;
  }

  &__action-icons {
    display: flex;
    gap: 48rpx;
    justify-content: center;
  }

  &__action-icon {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;

    &--active {
      .detail-page__heart-icon {
        background: linear-gradient(135deg, #ff5252, #ff1744);
      }

      .detail-page__star-icon {
        background: linear-gradient(135deg, #ffab00, #ff6d00);
      }

      .detail-page__action-icon-text {
        color: #00d4ff;
      }
    }
  }

  &__heart-icon {
    width: 40rpx;
    height: 40rpx;
    background: #5a5e72;
    border-radius: 50% 50% 50% 0;
    transform: rotate(-45deg);
  }

  &__star-icon {
    width: 36rpx;
    height: 36rpx;
    background: #5a5e72;
    clip-path: polygon(50% 0%, 61% 35%, 98% 35%, 68% 57%, 79% 91%, 50% 70%, 21% 91%, 32% 57%, 2% 35%, 39% 35%);
  }

  &__action-icon-text {
    font-size: 22rpx;
    color: #8b8fa3;
  }

  &__copyright {
    margin: 0 24rpx;
    padding: 28rpx;
    background: #161b4a;
    border-radius: 24rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.1);
  }

  &__copyright-title {
    margin-bottom: 20rpx;
  }

  &__copyright-title-text {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 600;
  }

  &__copyright-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__copyright-link {
    font-size: 24rpx;
    color: #00d4ff;
  }

  &__related {
    margin-top: 40rpx;
  }

  &__related-header {
    padding: 0 24rpx;
    margin-bottom: 24rpx;
  }

  &__related-title {
    font-size: 32rpx;
    color: #ffffff;
    font-weight: 700;
  }

  &__related-scroll {
    width: 100%;
  }

  &__related-list {
    display: inline-flex;
    padding: 0 24rpx;
    gap: 20rpx;
  }

  &__related-item {
    width: 300rpx;
    flex-shrink: 0;
  }

  &__bottom-space {
    height: 48rpx;
  }

  &__modal-mask {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.6);
    z-index: 999;
    display: flex;
    align-items: flex-end;
  }

  &__modal {
    width: 100%;
    background: #161b4a;
    border-radius: 32rpx 32rpx 0 0;
    padding: 40rpx 32rpx;
    padding-bottom: calc(40rpx + env(safe-area-inset-bottom));
  }

  &__modal-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 32rpx;
  }

  &__modal-title {
    font-size: 34rpx;
    color: #ffffff;
    font-weight: 700;
  }

  &__modal-close {
    width: 48rpx;
    height: 48rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__modal-close-icon {
    width: 28rpx;
    height: 28rpx;
    position: relative;

    &::before {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 28rpx;
      height: 4rpx;
      background: #8b8fa3;
      border-radius: 2rpx;
      transform: translate(-50%, -50%) rotate(45deg);
    }

    &::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 28rpx;
      height: 4rpx;
      background: #8b8fa3;
      border-radius: 2rpx;
      transform: translate(-50%, -50%) rotate(-45deg);
    }
  }

  &__modal-body {
    margin-bottom: 40rpx;
  }

  &__modal-info {
    display: flex;
    align-items: center;
    padding: 24rpx;
    background: #0a0e27;
    border-radius: 20rpx;
    margin-bottom: 32rpx;
  }

  &__modal-cover {
    width: 120rpx;
    height: 120rpx;
    border-radius: 16rpx;
    margin-right: 24rpx;
    flex-shrink: 0;
  }

  &__modal-detail {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12rpx;
  }

  &__modal-name {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
  }

  &__modal-pay {
    &-label {
      font-size: 26rpx;
      color: #8b8fa3;
      margin-bottom: 20rpx;
      display: block;
    }

    &-options {
      display: flex;
      flex-direction: column;
      gap: 20rpx;
    }

    &-option {
      display: flex;
      align-items: center;
      gap: 16rpx;
      padding: 24rpx;
      background: #0a0e27;
      border-radius: 16rpx;
      border: 2rpx solid rgba(255, 255, 255, 0.06);

      &--active {
        border-color: rgba(0, 212, 255, 0.4);
      }
    }

    &-radio {
      width: 36rpx;
      height: 36rpx;
      border-radius: 50%;
      border: 3rpx solid #5a5e72;
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }

    &-radio-inner {
      width: 20rpx;
      height: 20rpx;
      border-radius: 50%;
      background: #00d4ff;
    }

    &-text {
      font-size: 28rpx;
      color: #ffffff;
    }
  }

  &__modal-footer {
    padding-top: 8rpx;
  }

  &__modal-confirm {
    height: 88rpx;
    border-radius: 44rpx;
    background: linear-gradient(135deg, #00d4ff, #0091ea);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8rpx 24rpx rgba(0, 212, 255, 0.3);

    &:active {
      transform: scale(0.97);
    }
  }

  &__modal-confirm-text {
    font-size: 32rpx;
    color: #ffffff;
    font-weight: 700;
  }
}
</style>
