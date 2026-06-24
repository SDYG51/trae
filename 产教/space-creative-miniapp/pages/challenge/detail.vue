<template>
  <view class="detail-page">
    <sc-nav-bar :title="$t('challenge.detail')" />

    <scroll-view class="detail-page__scroll" scroll-y>
      <view class="detail-page__cover">
        <image class="detail-page__cover-img" :src="detail.cover" mode="aspectFill" />
        <view class="detail-page__cover-status" :class="'detail-page__cover-status--' + detail.status">
          <text class="detail-page__cover-status-text">{{ statusText }}</text>
        </view>
      </view>

      <view class="detail-page__info">
        <text class="detail-page__title">{{ detail.title }}</text>

        <view class="detail-page__organizer">
          <image class="detail-page__organizer-avatar" :src="detail.organizerAvatar" mode="aspectFill" />
          <view class="detail-page__organizer-info">
            <text class="detail-page__organizer-label">{{ $t('challenge.organizer') }}</text>
            <text class="detail-page__organizer-name">{{ detail.organizer }}</text>
          </view>
        </view>

        <view class="detail-page__meta">
          <view class="detail-page__meta-item">
            <view class="detail-page__meta-icon detail-page__meta-icon--prize"></view>
            <text class="detail-page__meta-label">{{ $t('challenge.prize') }}</text>
            <text class="detail-page__meta-value detail-page__meta-value--prize">¥{{ detail.prize }}</text>
          </view>
          <view class="detail-page__meta-item">
            <view class="detail-page__meta-icon detail-page__meta-icon--deadline"></view>
            <text class="detail-page__meta-label">{{ $t('challenge.deadline') }}</text>
            <text class="detail-page__meta-value">{{ detail.deadline }}</text>
          </view>
          <view class="detail-page__meta-item">
            <view class="detail-page__meta-icon detail-page__meta-icon--people"></view>
            <text class="detail-page__meta-label">{{ $t('challenge.participantCount') }}</text>
            <text class="detail-page__meta-value">{{ detail.participants }}</text>
          </view>
        </view>
      </view>

      <view class="detail-page__rules">
        <view class="detail-page__rules-header" @tap="toggleRules">
          <text class="detail-page__rules-title">{{ $t('challenge.rules') }}</text>
          <view class="detail-page__rules-arrow" :class="{ 'detail-page__rules-arrow--expand': rulesExpanded }"></view>
        </view>
        <view v-if="rulesExpanded" class="detail-page__rules-body">
          <text class="detail-page__rules-text">{{ detail.rules }}</text>
        </view>
      </view>

      <view class="detail-page__submissions">
        <view class="detail-page__submissions-header">
          <text class="detail-page__submissions-title">{{ $t('challenge.submissions') }}</text>
          <view class="detail-page__sort">
            <view
              class="detail-page__sort-tab"
              :class="{ 'detail-page__sort-tab--active': sortType === 'latest' }"
              @tap="switchSort('latest')"
            >
              <text class="detail-page__sort-text">{{ $t('challenge.latest') }}</text>
            </view>
            <view
              class="detail-page__sort-tab"
              :class="{ 'detail-page__sort-tab--active': sortType === 'hot' }"
              @tap="switchSort('hot')"
            >
              <text class="detail-page__sort-text">{{ $t('challenge.hot') }}</text>
            </view>
          </view>
        </view>

        <view class="detail-page__grid">
          <view v-for="item in submissionList" :key="item.id" class="detail-page__work">
            <image class="detail-page__work-cover" :src="item.cover" mode="aspectFill" />
            <view class="detail-page__work-info">
              <text class="detail-page__work-title">{{ item.title }}</text>
              <text class="detail-page__work-author">{{ item.author }}</text>
              <sc-vote-bar :count="item.votes" :is-voted="item.isVoted" @vote="onVote(item)" />
            </view>
          </view>
        </view>

        <view v-if="!submissionList.length" class="detail-page__submissions-empty">
          <sc-empty :text="$t('challenge.noWorks')" />
        </view>
      </view>

      <view class="detail-page__bottom-space"></view>
    </scroll-view>

    <view class="detail-page__footer">
      <template v-if="isDesigner">
        <view class="detail-page__footer-btn detail-page__footer-btn--join" @tap="handleJoin">
          <text class="detail-page__footer-btn-text">{{ $t('challenge.joinChallenge') }}</text>
        </view>
        <view class="detail-page__footer-btn detail-page__footer-btn--submit" @tap="handleSubmitWork">
          <text class="detail-page__footer-btn-text">{{ $t('challenge.submitWork') }}</text>
        </view>
      </template>
      <template v-else-if="isBrand">
        <view class="detail-page__footer-btn detail-page__footer-btn--ranking" @tap="showRanking">
          <text class="detail-page__footer-btn-text">{{ $t('challenge.viewRanking') }}</text>
        </view>
      </template>
    </view>

    <view v-if="rankingVisible" class="detail-page__modal-mask" @tap="closeRanking">
      <view class="detail-page__modal" @tap.stop>
        <view class="detail-page__modal-header">
          <text class="detail-page__modal-title">{{ $t('challenge.ranking') }}</text>
          <view class="detail-page__modal-close" @tap="closeRanking">
            <view class="detail-page__modal-close-icon"></view>
          </view>
        </view>
        <view class="detail-page__modal-body">
          <view class="detail-page__rank-header">
            <text class="detail-page__rank-col detail-page__rank-col--rank">{{ $t('challenge.rank') }}</text>
            <text class="detail-page__rank-col detail-page__rank-col--work">{{ $t('challenge.submissions') }}</text>
            <text class="detail-page__rank-col detail-page__rank-col--author">{{ $t('challenge.author') }}</text>
            <text class="detail-page__rank-col detail-page__rank-col--votes">{{ $t('challenge.voteCount') }}</text>
          </view>
          <view v-for="(item, index) in rankingList" :key="item.id" class="detail-page__rank-row">
            <text class="detail-page__rank-col detail-page__rank-col--rank" :class="{ 'detail-page__rank-col--top': index < 3 }">{{ index + 1 }}</text>
            <text class="detail-page__rank-col detail-page__rank-col--work">{{ item.title }}</text>
            <text class="detail-page__rank-col detail-page__rank-col--author">{{ item.author }}</text>
            <text class="detail-page__rank-col detail-page__rank-col--votes">{{ item.votes }}</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/store/user'
import { getChallengeDetail, getSubmissions, getRanking, joinChallenge, voteSubmission } from '@/api/challenge'

const { t } = useI18n()
const userStore = useUserStore()

const isDesigner = computed(() => userStore.isDesigner)
const isBrand = computed(() => userStore.isBrand)

const detail = ref({
  id: '',
  title: '',
  cover: '',
  status: 'ongoing',
  organizer: '',
  organizerAvatar: '',
  prize: 0,
  deadline: '',
  participants: 0,
  rules: ''
})

const rulesExpanded = ref(false)
const sortType = ref('latest')
const submissionList = ref([])
const rankingList = ref([])
const rankingVisible = ref(false)

const statusText = computed(() => {
  const map = {
    ongoing: t('challenge.ongoing'),
    upcoming: t('challenge.upcoming'),
    ended: t('challenge.ended')
  }
  return map[detail.value.status] || t('challenge.ongoing')
})

const mockDetail = {
  id: '1',
  title: '航天器外观设计挑战赛',
  cover: '/static/mock/challenge1.png',
  status: 'ongoing',
  organizer: '中国航天科技集团',
  organizerAvatar: '/static/mock/avatar_org1.png',
  prize: 50000,
  deadline: '2026-07-15',
  participants: 128,
  rules: '1. 参赛作品须为原创设计，不得抄袭他人作品\n2. 设计需融入航天元素，体现科技感与未来感\n3. 提交格式为高清图片（分辨率不低于3000x2000）\n4. 每位参赛者最多提交3件作品\n5. 评审标准：创意性40%、美观性30%、可行性30%\n6. 获奖作品将在航天展览中展出'
}

const mockSubmissions = [
  { id: 1, cover: '/static/mock/work1.png', title: '星际穿梭者', author: '宇宙画师', votes: 256, isVoted: false },
  { id: 2, cover: '/static/mock/work2.png', title: '银河猎鹰', author: '航天建模师', votes: 198, isVoted: false },
  { id: 3, cover: '/static/mock/work3.png', title: '深空探索号', author: '3D宇宙', votes: 167, isVoted: false },
  { id: 4, cover: '/static/mock/work4.png', title: '星辰号', author: '设计工坊', votes: 134, isVoted: false },
  { id: 5, cover: '/static/mock/work5.png', title: '天际飞行器', author: '星际画师', votes: 89, isVoted: false },
  { id: 6, cover: '/static/mock/work6.png', title: '光速巡航者', author: '深空摄影', votes: 67, isVoted: false }
]

const mockRanking = [
  { id: 1, title: '星际穿梭者', author: '宇宙画师', votes: 256 },
  { id: 2, title: '银河猎鹰', author: '航天建模师', votes: 198 },
  { id: 3, title: '深空探索号', author: '3D宇宙', votes: 167 },
  { id: 4, title: '星辰号', author: '设计工坊', votes: 134 },
  { id: 5, title: '天际飞行器', author: '星际画师', votes: 89 },
  { id: 6, title: '光速巡航者', author: '深空摄影', votes: 67 },
  { id: 7, title: '极光号', author: '声波实验室', votes: 56 },
  { id: 8, title: '暗物质号', author: '量子设计', votes: 45 },
  { id: 9, title: '超新星号', author: '星云创意', votes: 34 },
  { id: 10, title: '脉冲星号', author: '光年设计', votes: 23 }
]

const loadDetail = async () => {
  const pages = getCurrentPages()
  const currentPage = pages[pages.length - 1]
  const id = currentPage.options?.id || currentPage.$page?.options?.id

  try {
    const res = await getChallengeDetail(id)
    detail.value = res
  } catch (e) {
    detail.value = mockDetail
  }
}

const loadSubmissions = async () => {
  try {
    const res = await getSubmissions(detail.value.id, { sort: sortType.value })
    submissionList.value = res.list || []
  } catch (e) {
    submissionList.value = mockSubmissions
  }
}

const toggleRules = () => {
  rulesExpanded.value = !rulesExpanded.value
}

const switchSort = (val) => {
  if (sortType.value === val) return
  sortType.value = val
  loadSubmissions()
}

const onVote = async (item) => {
  try {
    await voteSubmission(item.id)
    item.isVoted = true
    item.votes += 1
  } catch (e) {
    item.isVoted = true
    item.votes += 1
  }
}

const handleJoin = async () => {
  try {
    await joinChallenge(detail.value.id)
    uni.showToast({ title: t('common.success'), icon: 'success' })
  } catch (e) {
    uni.showToast({ title: t('common.fail'), icon: 'none' })
  }
}

const handleSubmitWork = () => {
  uni.navigateTo({ url: `/pages/challenge/submit?id=${detail.value.id}` })
}

const showRanking = async () => {
  try {
    const res = await getRanking(detail.value.id)
    rankingList.value = res.list || []
  } catch (e) {
    rankingList.value = mockRanking
  }
  rankingVisible.value = true
}

const closeRanking = () => {
  rankingVisible.value = false
}

loadDetail()
loadSubmissions()
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  background: #0a0e27;

  &__scroll {
    height: calc(100vh - var(--window-top) - 120rpx);
  }

  &__cover {
    position: relative;
    width: 100%;
    height: 400rpx;
    overflow: hidden;

    &-img {
      width: 100%;
      height: 100%;
    }

    &-status {
      position: absolute;
      top: 24rpx;
      left: 24rpx;
      padding: 8rpx 24rpx;
      border-radius: 24rpx;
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
        font-size: 24rpx;
        font-weight: 500;
      }
    }

    &-status--ongoing &-status-text {
      color: #00e676;
    }

    &-status--upcoming &-status-text {
      color: #ffab00;
    }

    &-status--ended &-status-text {
      color: #8b8fa3;
    }
  }

  &__info {
    padding: 32rpx 24rpx;
  }

  &__title {
    font-size: 38rpx;
    color: #ffffff;
    font-weight: 700;
    display: block;
    margin-bottom: 24rpx;
  }

  &__organizer {
    display: flex;
    align-items: center;
    margin-bottom: 28rpx;

    &-avatar {
      width: 64rpx;
      height: 64rpx;
      border-radius: 50%;
      border: 2rpx solid rgba(0, 212, 255, 0.3);
      margin-right: 20rpx;
      flex-shrink: 0;
    }

    &-info {
      display: flex;
      flex-direction: column;
      gap: 4rpx;
    }

    &-label {
      font-size: 22rpx;
      color: #8b8fa3;
    }

    &-name {
      font-size: 28rpx;
      color: #ffffff;
      font-weight: 500;
    }
  }

  &__meta {
    display: flex;
    flex-direction: column;
    gap: 20rpx;
    padding: 28rpx;
    background: #161b4a;
    border-radius: 24rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.1);

    &-item {
      display: flex;
      align-items: center;
    }

    &-icon {
      width: 32rpx;
      height: 32rpx;
      margin-right: 16rpx;
      flex-shrink: 0;

      &--prize {
        background: linear-gradient(135deg, #7c4dff, #b388ff);
        border-radius: 8rpx;
        position: relative;

        &::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -50%);
          width: 14rpx;
          height: 14rpx;
          border: 3rpx solid #ffffff;
          border-radius: 50%;
        }
      }

      &--deadline {
        border: 3rpx solid #00d4ff;
        border-radius: 50%;
        position: relative;

        &::after {
          content: '';
          position: absolute;
          top: 4rpx;
          left: 50%;
          transform: translateX(-50%);
          width: 2rpx;
          height: 10rpx;
          background: #00d4ff;
        }
      }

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
          width: 14rpx;
          height: 14rpx;
          background: #00d4ff;
          border-radius: 50%;
        }
      }
    }

    &-label {
      font-size: 26rpx;
      color: #8b8fa3;
      margin-right: 16rpx;
      min-width: 120rpx;
    }

    &-value {
      font-size: 28rpx;
      color: #ffffff;
      font-weight: 500;

      &--prize {
        color: #7c4dff;
        font-size: 34rpx;
        font-weight: 700;
      }
    }
  }

  &__rules {
    margin: 0 24rpx;
    padding: 28rpx;
    background: #161b4a;
    border-radius: 24rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.1);

    &-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    &-title {
      font-size: 30rpx;
      color: #ffffff;
      font-weight: 600;
    }

    &-arrow {
      width: 20rpx;
      height: 20rpx;
      border-top: 4rpx solid #8b8fa3;
      border-right: 4rpx solid #8b8fa3;
      transform: rotate(135deg);
      transition: transform 0.3s ease;

      &--expand {
        transform: rotate(-45deg);
      }
    }

    &-body {
      margin-top: 24rpx;
      padding-top: 24rpx;
      border-top: 2rpx solid rgba(255, 255, 255, 0.06);
    }

    &-text {
      font-size: 26rpx;
      color: #8b8fa3;
      line-height: 44rpx;
      white-space: pre-line;
    }
  }

  &__submissions {
    margin-top: 32rpx;
    padding: 0 24rpx;

    &-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 24rpx;
    }

    &-title {
      font-size: 32rpx;
      color: #ffffff;
      font-weight: 700;
    }

    &-empty {
      padding: 80rpx 0;
    }
  }

  &__sort {
    display: flex;
    gap: 8rpx;

    &-tab {
      padding: 8rpx 20rpx;
      border-radius: 20rpx;
      background: #161b4a;

      &--active {
        background: rgba(0, 212, 255, 0.15);

        .detail-page__sort-text {
          color: #00d4ff;
        }
      }
    }

    &-text {
      font-size: 24rpx;
      color: #8b8fa3;
    }
  }

  &__grid {
    display: flex;
    flex-wrap: wrap;
    gap: 20rpx;
  }

  &__work {
    width: calc(50% - 10rpx);
    border-radius: 20rpx;
    overflow: hidden;
    background: #161b4a;
    border: 2rpx solid rgba(255, 255, 255, 0.08);

    &-cover {
      width: 100%;
      height: 280rpx;
    }

    &-info {
      padding: 20rpx;
    }

    &-title {
      font-size: 26rpx;
      color: #ffffff;
      font-weight: 500;
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      margin-bottom: 8rpx;
    }

    &-author {
      font-size: 22rpx;
      color: #8b8fa3;
      display: block;
      margin-bottom: 12rpx;
    }
  }

  &__bottom-space {
    height: 160rpx;
  }

  &__footer {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    gap: 20rpx;
    padding: 20rpx 24rpx;
    padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
    background: #0a0e27;
    border-top: 2rpx solid rgba(255, 255, 255, 0.06);
    z-index: 100;

    &-btn {
      flex: 1;
      height: 88rpx;
      border-radius: 44rpx;
      display: flex;
      align-items: center;
      justify-content: center;

      &--join {
        background: rgba(0, 212, 255, 0.15);
        border: 2rpx solid rgba(0, 212, 255, 0.4);
      }

      &--submit {
        background: linear-gradient(135deg, #00d4ff, #7c4dff);
        box-shadow: 0 8rpx 24rpx rgba(0, 212, 255, 0.3);
      }

      &--ranking {
        background: linear-gradient(135deg, #7c4dff, #b388ff);
        box-shadow: 0 8rpx 24rpx rgba(124, 77, 255, 0.3);
      }

      &:active {
        transform: scale(0.97);
      }

      &-text {
        font-size: 30rpx;
        color: #ffffff;
        font-weight: 700;
      }
    }

    &-btn--join &-btn-text {
      color: #00d4ff;
    }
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
    max-height: 70vh;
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
    overflow-y: auto;
    max-height: 55vh;
  }

  &__rank-header {
    display: flex;
    align-items: center;
    padding: 16rpx 0;
    border-bottom: 2rpx solid rgba(255, 255, 255, 0.06);
  }

  &__rank-row {
    display: flex;
    align-items: center;
    padding: 24rpx 0;
    border-bottom: 2rpx solid rgba(255, 255, 255, 0.04);
  }

  &__rank-col {
    font-size: 26rpx;
    color: #8b8fa3;

    &--rank {
      width: 80rpx;
      text-align: center;
      font-weight: 700;
    }

    &--work {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      color: #ffffff;
    }

    &--author {
      width: 160rpx;
      text-align: center;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }

    &--votes {
      width: 100rpx;
      text-align: right;
      color: #7c4dff;
      font-weight: 600;
    }

    &--top {
      color: #ffab00;
      font-size: 30rpx;
    }
  }
}
</style>
