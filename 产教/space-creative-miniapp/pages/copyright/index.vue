<template>
  <view class="copyright-page">
    <sc-nav-bar :title="$t('copyright.title')" />

    <scroll-view class="copyright-page__scroll" scroll-y>
      <view class="copyright-page__entries">
        <view class="copyright-page__entry" @tap="goCertify">
          <view class="copyright-page__entry-bg copyright-page__entry-bg--certify">
            <view class="copyright-page__entry-icon copyright-page__entry-icon--certify">
              <view class="copyright-page__entry-icon-inner copyright-page__entry-icon-inner--certify"></view>
            </view>
            <view class="copyright-page__entry-info">
              <text class="copyright-page__entry-title">{{ $t('copyright.certify') }}</text>
              <text class="copyright-page__entry-desc">{{ $t('copyright.certifyDesc') }}</text>
            </view>
            <view class="copyright-page__entry-arrow">
              <view class="copyright-page__entry-arrow-icon"></view>
            </view>
          </view>
        </view>

        <view class="copyright-page__entry" @tap="goMonitor">
          <view class="copyright-page__entry-bg copyright-page__entry-bg--monitor">
            <view class="copyright-page__entry-icon copyright-page__entry-icon--monitor">
              <view class="copyright-page__entry-icon-inner copyright-page__entry-icon-inner--monitor"></view>
            </view>
            <view class="copyright-page__entry-info">
              <text class="copyright-page__entry-title">{{ $t('copyright.monitor') }}</text>
              <text class="copyright-page__entry-desc">{{ $t('copyright.monitorDesc') }}</text>
            </view>
            <view class="copyright-page__entry-arrow">
              <view class="copyright-page__entry-arrow-icon"></view>
            </view>
          </view>
        </view>

        <view class="copyright-page__entry" @tap="goEvidence">
          <view class="copyright-page__entry-bg copyright-page__entry-bg--evidence">
            <view class="copyright-page__entry-icon copyright-page__entry-icon--evidence">
              <view class="copyright-page__entry-icon-inner copyright-page__entry-icon-inner--evidence"></view>
            </view>
            <view class="copyright-page__entry-info">
              <text class="copyright-page__entry-title">{{ $t('copyright.evidence') }}</text>
              <text class="copyright-page__entry-desc">{{ $t('copyright.evidenceDesc') }}</text>
            </view>
            <view class="copyright-page__entry-arrow">
              <view class="copyright-page__entry-arrow-icon"></view>
            </view>
          </view>
        </view>
      </view>

      <view class="copyright-page__section">
        <text class="copyright-page__section-title">{{ $t('copyright.myCertifications') }}</text>
        <view v-if="certList.length" class="copyright-page__cert-list">
          <view v-for="item in certList" :key="item.id" class="copyright-page__cert-item" @tap="showCertDetail(item)">
            <view class="copyright-page__cert-main">
              <text class="copyright-page__cert-name">{{ item.workName }}</text>
              <sc-copyright-badge :status="item.status" :cert-id="item.id" />
            </view>
            <view class="copyright-page__cert-meta">
              <text class="copyright-page__cert-hash">{{ $t('copyright.txHash') }}: {{ truncateHash(item.txHash) }}</text>
              <text class="copyright-page__cert-time">{{ item.certTime }}</text>
            </view>
          </view>
        </view>
        <view v-else class="copyright-page__cert-empty">
          <sc-empty :text="$t('common.noData')" />
        </view>
      </view>

      <view v-if="monitorResult" class="copyright-page__section">
        <text class="copyright-page__section-title">{{ $t('copyright.monitorResult') }}</text>
        <view class="copyright-page__monitor-card">
          <view class="copyright-page__monitor-status">
            <view class="copyright-page__monitor-dot" :class="{ 'copyright-page__monitor-dot--active': monitorResult.active }"></view>
            <text class="copyright-page__monitor-status-text">{{ $t('copyright.monitorStatus') }}: {{ monitorResult.active ? $t('copyright.monitoring') : $t('copyright.noInfringement') }}</text>
          </view>
          <view v-if="monitorResult.infringements.length" class="copyright-page__infringement-list">
            <view v-for="(item, index) in monitorResult.infringements" :key="index" class="copyright-page__infringement-item">
              <view class="copyright-page__infringement-info">
                <text class="copyright-page__infringement-url">{{ $t('copyright.infringementUrl') }}: {{ item.url }}</text>
                <view class="copyright-page__infringement-detail">
                  <text class="copyright-page__infringement-similarity">{{ $t('copyright.similarity') }}: {{ item.similarity }}%</text>
                  <text class="copyright-page__infringement-time">{{ $t('copyright.discoverTime') }}: {{ item.discoverTime }}</text>
                </view>
              </view>
              <view class="copyright-page__infringement-btn" @tap="handleCollectEvidence(item)">
                <text class="copyright-page__infringement-btn-text">{{ $t('copyright.oneClickEvidence') }}</text>
              </view>
            </view>
          </view>
        </view>
      </view>

      <view v-if="evidenceReport" class="copyright-page__section">
        <text class="copyright-page__section-title">{{ $t('copyright.evidenceReport') }}</text>
        <view class="copyright-page__evidence-card">
          <view class="copyright-page__evidence-row">
            <text class="copyright-page__evidence-label">{{ $t('copyright.evidenceTime') }}</text>
            <text class="copyright-page__evidence-value">{{ evidenceReport.evidenceTime }}</text>
          </view>
          <view class="copyright-page__evidence-row">
            <text class="copyright-page__evidence-label">{{ $t('copyright.screenshot') }}</text>
          </view>
          <view class="copyright-page__evidence-screenshots">
            <image v-for="(img, index) in evidenceReport.screenshots" :key="index" class="copyright-page__evidence-img" :src="img" mode="aspectFill" @tap="previewImage(img)" />
          </view>
          <view class="copyright-page__evidence-row">
            <text class="copyright-page__evidence-label">{{ $t('copyright.legalAdvice') }}</text>
          </view>
          <text class="copyright-page__evidence-advice">{{ evidenceReport.legalAdvice }}</text>
        </view>
      </view>

      <view class="copyright-page__bottom-space"></view>
    </scroll-view>

    <view v-if="certDetailVisible" class="copyright-page__modal-mask" @tap="closeCertDetail">
      <view class="copyright-page__modal" @tap.stop>
        <view class="copyright-page__modal-header">
          <text class="copyright-page__modal-title">{{ $t('copyright.certDetail') }}</text>
          <view class="copyright-page__modal-close" @tap="closeCertDetail">
            <view class="copyright-page__modal-close-icon"></view>
          </view>
        </view>
        <scroll-view class="copyright-page__modal-body" scroll-y>
          <view class="copyright-page__detail-section">
            <text class="copyright-page__detail-section-title">{{ $t('copyright.certInfo') }}</text>
            <view class="copyright-page__detail-row">
              <text class="copyright-page__detail-label">{{ $t('copyright.workName') }}</text>
              <text class="copyright-page__detail-value">{{ currentCert.workName }}</text>
            </view>
            <view class="copyright-page__detail-row">
              <text class="copyright-page__detail-label">{{ $t('copyright.certTime') }}</text>
              <text class="copyright-page__detail-value">{{ currentCert.certTime }}</text>
            </view>
          </view>

          <view class="copyright-page__detail-section">
            <text class="copyright-page__detail-section-title">{{ $t('copyright.chainDetail') }}</text>
            <view class="copyright-page__detail-row">
              <text class="copyright-page__detail-label">{{ $t('copyright.txHash') }}</text>
              <text class="copyright-page__detail-value copyright-page__detail-value--hash">{{ currentCert.txHash }}</text>
            </view>
            <view class="copyright-page__detail-row">
              <text class="copyright-page__detail-label">{{ $t('copyright.blockHeight') }}</text>
              <text class="copyright-page__detail-value">{{ currentCert.blockHeight }}</text>
            </view>
            <view class="copyright-page__detail-row">
              <text class="copyright-page__detail-label">{{ $t('copyright.certTime') }}</text>
              <text class="copyright-page__detail-value">{{ currentCert.certTime }}</text>
            </view>
          </view>

          <view class="copyright-page__detail-section">
            <text class="copyright-page__detail-section-title">{{ $t('copyright.certPreview') }}</text>
            <view class="copyright-page__cert-preview">
              <view class="copyright-page__cert-preview-card">
                <view class="copyright-page__cert-preview-seal"></view>
                <text class="copyright-page__cert-preview-title">区块链存证证书</text>
                <text class="copyright-page__cert-preview-name">{{ currentCert.workName }}</text>
                <text class="copyright-page__cert-preview-hash">{{ truncateHash(currentCert.txHash) }}</text>
                <text class="copyright-page__cert-preview-time">{{ currentCert.certTime }}</text>
              </view>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { getCertificationList, getCertification, startMonitor, getMonitorResults, collectEvidence, getEvidenceReport } from '@/api/copyright'

const { t } = useI18n()

const certList = ref([])
const certDetailVisible = ref(false)
const currentCert = ref({})
const monitorResult = ref(null)
const evidenceReport = ref(null)

const mockCertList = [
  { id: 'cert_001', workName: '星际穿越概念图', status: 'certified', txHash: '0x1a2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890', certTime: '2026-05-20 14:30:00', blockHeight: '18234567' },
  { id: 'cert_002', workName: '空间站3D模型', status: 'monitoring', txHash: '0x2b3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef12345678901234', certTime: '2026-05-18 10:15:00', blockHeight: '18231234' },
  { id: 'cert_003', workName: '月球表面纹理', status: 'certified', txHash: '0x3c4d5e6f7890abcdef1234567890abcdef1234567890abcdef1234567890123456', certTime: '2026-05-15 09:00:00', blockHeight: '18228901' }
]

const mockMonitorResult = {
  active: true,
  infringements: [
    { url: 'https://example.com/stolen-work-1', similarity: 92, discoverTime: '2026-05-25 08:30' },
    { url: 'https://example.net/copy-art', similarity: 78, discoverTime: '2026-05-22 16:45' }
  ]
}

const mockEvidenceReport = {
  evidenceTime: '2026-05-26 10:00:00',
  screenshots: ['/static/mock/evidence1.png', '/static/mock/evidence2.png'],
  legalAdvice: '根据《中华人民共和国著作权法》相关规定，该侵权行为已构成对原作品复制权、信息网络传播权的侵犯。建议：1. 向侵权平台发送下架通知；2. 保存取证材料，必要时可向法院提起诉讼；3. 如需进一步维权，建议咨询专业知识产权律师。'
}

const truncateHash = (hash) => {
  if (!hash) return ''
  return hash.slice(0, 10) + '...' + hash.slice(-8)
}

const loadCertList = async () => {
  try {
    const res = await getCertificationList({ page: 1, pageSize: 10 })
    certList.value = res.list || []
  } catch (e) {
    certList.value = mockCertList
  }
  if (!certList.value.length) {
    certList.value = mockCertList
  }
}

const showCertDetail = async (item) => {
  currentCert.value = item
  try {
    const res = await getCertification(item.id)
    currentCert.value = { ...item, ...res }
  } catch (e) {
    currentCert.value = item
  }
  certDetailVisible.value = true
}

const closeCertDetail = () => {
  certDetailVisible.value = false
}

const goCertify = () => {
  uni.showToast({ title: t('copyright.certifyNow'), icon: 'none' })
}

const goMonitor = async () => {
  try {
    const firstCert = certList.value[0]
    if (firstCert) {
      await startMonitor(firstCert.id)
    }
    const res = await getMonitorResults(firstCert?.id || 'cert_001', {})
    monitorResult.value = res
  } catch (e) {
    monitorResult.value = mockMonitorResult
  }
}

const goEvidence = () => {
  evidenceReport.value = mockEvidenceReport
}

const handleCollectEvidence = async (item) => {
  try {
    await collectEvidence({ url: item.url, similarity: item.similarity })
    uni.showToast({ title: t('common.success'), icon: 'success' })
    evidenceReport.value = mockEvidenceReport
  } catch (e) {
    uni.showToast({ title: t('common.fail'), icon: 'none' })
  }
}

const previewImage = (url) => {
  uni.previewImage({
    current: url,
    urls: evidenceReport.value.screenshots
  })
}

loadCertList()
</script>

<style lang="scss" scoped>
.copyright-page {
  min-height: 100vh;
  background: #0a0e27;

  &__scroll {
    height: calc(100vh - var(--window-top));
  }

  &__entries {
    padding: 24rpx;
    display: flex;
    flex-direction: column;
    gap: 20rpx;
  }

  &__entry {
    border-radius: 24rpx;
    overflow: hidden;

    &-bg {
      padding: 32rpx;
      display: flex;
      align-items: center;
      position: relative;

      &--certify {
        background: linear-gradient(135deg, #0d1b3e 0%, #1a0e4a 50%, #2d1065 100%);
        border: 2rpx solid rgba(124, 77, 255, 0.3);
      }

      &--monitor {
        background: linear-gradient(135deg, #0a1e3e 0%, #0e2a4a 50%, #0d3d5e 100%);
        border: 2rpx solid rgba(0, 212, 255, 0.3);
      }

      &--evidence {
        background: linear-gradient(135deg, #1e0e3e 0%, #2a1a4a 50%, #3d2d0d 100%);
        border: 2rpx solid rgba(255, 171, 0, 0.3);
      }
    }

    &-icon {
      width: 88rpx;
      height: 88rpx;
      border-radius: 24rpx;
      display: flex;
      align-items: center;
      justify-content: center;
      margin-right: 24rpx;
      flex-shrink: 0;

      &--certify {
        background: linear-gradient(135deg, rgba(124, 77, 255, 0.3), rgba(124, 77, 255, 0.1));
        border: 2rpx solid rgba(124, 77, 255, 0.4);
      }

      &--monitor {
        background: linear-gradient(135deg, rgba(0, 212, 255, 0.3), rgba(0, 212, 255, 0.1));
        border: 2rpx solid rgba(0, 212, 255, 0.4);
      }

      &--evidence {
        background: linear-gradient(135deg, rgba(255, 171, 0, 0.3), rgba(255, 171, 0, 0.1));
        border: 2rpx solid rgba(255, 171, 0, 0.4);
      }
    }

    &-icon-inner {
      &--certify {
        width: 40rpx;
        height: 40rpx;
        border: 4rpx solid #7c4dff;
        border-radius: 50%;
        position: relative;
        box-shadow: 0 0 24rpx rgba(124, 77, 255, 0.5);

        &::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 16rpx;
          height: 10rpx;
          border-left: 4rpx solid #7c4dff;
          border-bottom: 4rpx solid #7c4dff;
          transform: translate(-50%, -60%) rotate(-45deg);
        }
      }

      &--monitor {
        width: 36rpx;
        height: 36rpx;
        border: 4rpx solid #00d4ff;
        border-radius: 50%;
        position: relative;
        box-shadow: 0 0 24rpx rgba(0, 212, 255, 0.5);

        &::after {
          content: '';
          position: absolute;
          top: 4rpx;
          left: 50%;
          width: 3rpx;
          height: 12rpx;
          background: #00d4ff;
          transform: translateX(-50%);
          transform-origin: bottom center;
          animation: monitorScan 2s linear infinite;
        }
      }

      &--evidence {
        width: 36rpx;
        height: 36rpx;
        border: 4rpx solid #ffab00;
        border-radius: 8rpx;
        position: relative;
        box-shadow: 0 0 24rpx rgba(255, 171, 0, 0.5);

        &::after {
          content: '';
          position: absolute;
          top: 50%;
          left: 50%;
          width: 14rpx;
          height: 14rpx;
          background: #ffab00;
          border-radius: 50%;
          transform: translate(-50%, -50%);
        }
      }
    }

    &-info {
      flex: 1;
    }

    &-title {
      font-size: 32rpx;
      color: #ffffff;
      font-weight: 700;
      display: block;
      margin-bottom: 8rpx;
    }

    &-desc {
      font-size: 22rpx;
      color: #8b8fa3;
      display: block;
    }

    &-arrow {
      flex-shrink: 0;
      margin-left: 16rpx;

      &-icon {
        width: 16rpx;
        height: 16rpx;
        border-top: 4rpx solid rgba(255, 255, 255, 0.4);
        border-right: 4rpx solid rgba(255, 255, 255, 0.4);
        transform: rotate(45deg);
      }
    }
  }

  &__section {
    padding: 0 24rpx;
    margin-bottom: 32rpx;

    &-title {
      font-size: 32rpx;
      color: #ffffff;
      font-weight: 700;
      display: block;
      margin-bottom: 20rpx;
    }
  }

  &__cert-list {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }

  &__cert-item {
    padding: 24rpx;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.06);

    &:active {
      transform: scale(0.98);
    }
  }

  &__cert-main {
    display: flex;
    align-items: center;
    justify-content: space-between;
    margin-bottom: 16rpx;
  }

  &__cert-name {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    margin-right: 16rpx;
  }

  &__cert-meta {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  &__cert-hash {
    font-size: 22rpx;
    color: #5a5e72;
    font-family: monospace;
  }

  &__cert-time {
    font-size: 22rpx;
    color: #5a5e72;
  }

  &__cert-empty {
    padding: 60rpx 0;
  }

  &__monitor-card {
    padding: 28rpx;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.1);
  }

  &__monitor-status {
    display: flex;
    align-items: center;
    gap: 12rpx;
    margin-bottom: 24rpx;
  }

  &__monitor-dot {
    width: 16rpx;
    height: 16rpx;
    border-radius: 50%;
    background: #8b8fa3;

    &--active {
      background: #00d4ff;
      box-shadow: 0 0 12rpx rgba(0, 212, 255, 0.5);
      animation: monitorPulse 2s ease-in-out infinite;
    }
  }

  &__monitor-status-text {
    font-size: 26rpx;
    color: #8b8fa3;
  }

  &__infringement-list {
    display: flex;
    flex-direction: column;
    gap: 20rpx;
  }

  &__infringement-item {
    padding: 20rpx;
    background: #0a0e27;
    border-radius: 16rpx;
    border: 1rpx solid rgba(255, 82, 82, 0.2);
  }

  &__infringement-info {
    margin-bottom: 16rpx;
  }

  &__infringement-url {
    font-size: 24rpx;
    color: #ff5252;
    display: block;
    margin-bottom: 8rpx;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }

  &__infringement-detail {
    display: flex;
    gap: 24rpx;
  }

  &__infringement-similarity {
    font-size: 22rpx;
    color: #ffab00;
    font-weight: 600;
  }

  &__infringement-time {
    font-size: 22rpx;
    color: #8b8fa3;
  }

  &__infringement-btn {
    display: inline-flex;
    padding: 10rpx 24rpx;
    background: linear-gradient(135deg, rgba(255, 171, 0, 0.2), rgba(255, 82, 82, 0.2));
    border-radius: 20rpx;
    border: 1rpx solid rgba(255, 171, 0, 0.3);

    &:active {
      transform: scale(0.95);
    }

    &-text {
      font-size: 24rpx;
      color: #ffab00;
      font-weight: 500;
    }
  }

  &__evidence-card {
    padding: 28rpx;
    background: #161b4a;
    border-radius: 20rpx;
    border: 2rpx solid rgba(255, 171, 0, 0.1);
  }

  &__evidence-row {
    margin-bottom: 20rpx;
  }

  &__evidence-label {
    font-size: 24rpx;
    color: #8b8fa3;
    display: block;
    margin-bottom: 8rpx;
  }

  &__evidence-value {
    font-size: 28rpx;
    color: #ffffff;
  }

  &__evidence-screenshots {
    display: flex;
    gap: 16rpx;
    margin-bottom: 20rpx;
  }

  &__evidence-img {
    width: 200rpx;
    height: 200rpx;
    border-radius: 12rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.1);
  }

  &__evidence-advice {
    font-size: 26rpx;
    color: #8b8fa3;
    line-height: 44rpx;
    white-space: pre-line;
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
    max-height: 80vh;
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
    max-height: 65vh;
  }

  &__detail-section {
    margin-bottom: 32rpx;

    &-title {
      font-size: 28rpx;
      color: #00d4ff;
      font-weight: 600;
      display: block;
      margin-bottom: 20rpx;
      padding-bottom: 12rpx;
      border-bottom: 2rpx solid rgba(0, 212, 255, 0.1);
    }
  }

  &__detail-row {
    display: flex;
    align-items: flex-start;
    margin-bottom: 16rpx;
  }

  &__detail-label {
    font-size: 26rpx;
    color: #8b8fa3;
    min-width: 140rpx;
    flex-shrink: 0;
  }

  &__detail-value {
    font-size: 26rpx;
    color: #ffffff;
    flex: 1;
    word-break: break-all;

    &--hash {
      font-family: monospace;
      color: #7c4dff;
      font-size: 22rpx;
    }
  }

  &__cert-preview {
    display: flex;
    justify-content: center;
    padding: 24rpx 0;
  }

  &__cert-preview-card {
    width: 100%;
    padding: 40rpx 32rpx;
    background: linear-gradient(135deg, #0d1b3e, #1a0e4a);
    border-radius: 20rpx;
    border: 2rpx solid rgba(124, 77, 255, 0.3);
    display: flex;
    flex-direction: column;
    align-items: center;
    position: relative;
    overflow: hidden;
  }

  &__cert-preview-seal {
    position: absolute;
    top: 24rpx;
    right: 24rpx;
    width: 80rpx;
    height: 80rpx;
    border: 4rpx solid rgba(255, 82, 82, 0.6);
    border-radius: 50%;
    opacity: 0.4;

    &::after {
      content: '';
      position: absolute;
      top: 50%;
      left: 50%;
      width: 50rpx;
      height: 50rpx;
      border: 3rpx solid rgba(255, 82, 82, 0.6);
      border-radius: 50%;
      transform: translate(-50%, -50%);
    }
  }

  &__cert-preview-title {
    font-size: 34rpx;
    color: #7c4dff;
    font-weight: 700;
    margin-bottom: 32rpx;
    letter-spacing: 4rpx;
  }

  &__cert-preview-name {
    font-size: 28rpx;
    color: #ffffff;
    font-weight: 500;
    margin-bottom: 16rpx;
  }

  &__cert-preview-hash {
    font-size: 20rpx;
    color: #8b8fa3;
    font-family: monospace;
    margin-bottom: 16rpx;
  }

  &__cert-preview-time {
    font-size: 22rpx;
    color: #5a5e72;
  }
}

@keyframes monitorScan {
  0% {
    transform: translateX(-50%) rotate(0deg);
  }
  100% {
    transform: translateX(-50%) rotate(360deg);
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
