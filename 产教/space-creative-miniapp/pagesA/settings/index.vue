<template>
  <view class="settings-page">
    <sc-nav-bar :title="$t('settings.title')" />

    <scroll-view class="settings-page__scroll" scroll-y>
      <view class="settings-page__group">
        <view class="settings-page__item" @tap="navigateTo('/pagesA/settings/security')">
          <view class="settings-page__item-icon settings-page__item-icon--security"></view>
          <text class="settings-page__item-text">{{ $t('settings.accountSecurity') }}</text>
          <view class="settings-page__item-arrow"></view>
        </view>
        <view class="settings-page__item">
          <view class="settings-page__item-icon settings-page__item-icon--notify"></view>
          <text class="settings-page__item-text">{{ $t('settings.notification') }}</text>
          <switch
            class="settings-page__switch"
            :checked="notificationEnabled"
            color="#00d4ff"
            @change="onNotificationChange"
          />
        </view>
        <view class="settings-page__item" @tap="navigateTo('/pagesA/settings/privacy')">
          <view class="settings-page__item-icon settings-page__item-icon--privacy"></view>
          <text class="settings-page__item-text">{{ $t('settings.privacy') }}</text>
          <view class="settings-page__item-arrow"></view>
        </view>
      </view>

      <view class="settings-page__group">
        <view class="settings-page__item" @tap="toggleLang">
          <view class="settings-page__item-icon settings-page__item-icon--lang"></view>
          <text class="settings-page__item-text">{{ $t('settings.languageSetting') }}</text>
          <text class="settings-page__item-value">{{ appStore.locale === 'zh' ? $t('profile.languageZh') : $t('profile.languageEn') }}</text>
          <view class="settings-page__item-arrow"></view>
        </view>
        <view class="settings-page__item" @tap="handleClearCache">
          <view class="settings-page__item-icon settings-page__item-icon--cache"></view>
          <text class="settings-page__item-text">{{ $t('settings.clearCache') }}</text>
          <text class="settings-page__item-value">{{ cacheSize }}</text>
          <view class="settings-page__item-arrow"></view>
        </view>
      </view>

      <view class="settings-page__group">
        <view class="settings-page__item" @tap="navigateTo('/pagesA/settings/about')">
          <view class="settings-page__item-icon settings-page__item-icon--about"></view>
          <text class="settings-page__item-text">{{ $t('settings.aboutApp') }}</text>
          <view class="settings-page__item-arrow"></view>
        </view>
        <view class="settings-page__item" @tap="navigateTo('/pagesA/settings/terms')">
          <view class="settings-page__item-icon settings-page__item-icon--terms"></view>
          <text class="settings-page__item-text">{{ $t('settings.userAgreement') }}</text>
          <view class="settings-page__item-arrow"></view>
        </view>
        <view class="settings-page__item" @tap="navigateTo('/pagesA/settings/policy')">
          <view class="settings-page__item-icon settings-page__item-icon--policy"></view>
          <text class="settings-page__item-text">{{ $t('settings.privacyPolicy') }}</text>
          <view class="settings-page__item-arrow"></view>
        </view>
      </view>

      <view v-if="userStore.isLoggedIn" class="settings-page__group">
        <view class="settings-page__item settings-page__item--logout" @tap="handleLogout">
          <text class="settings-page__logout-text">{{ $t('settings.logout') }}</text>
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'

const { t } = useI18n()
const userStore = useUserStore()
const appStore = useAppStore()

const notificationEnabled = ref(true)
const cacheSize = ref('12.5MB')

const onNotificationChange = (e) => {
  notificationEnabled.value = e.detail.value
}

const toggleLang = () => {
  appStore.setLocale(appStore.locale === 'zh' ? 'en' : 'zh')
}

const handleClearCache = () => {
  uni.showModal({
    title: '',
    content: t('settings.clearCache') + '?',
    confirmText: t('common.confirm'),
    cancelText: t('common.cancel'),
    success: (res) => {
      if (res.confirm) {
        try {
          uni.clearStorageSync()
          cacheSize.value = '0MB'
          uni.showToast({ title: t('settings.cacheCleared'), icon: 'none' })
        } catch (e) {
          uni.showToast({ title: t('common.fail'), icon: 'none' })
        }
      }
    }
  })
}

const handleLogout = () => {
  uni.showModal({
    title: '',
    content: t('settings.logoutConfirm'),
    confirmText: t('common.confirm'),
    cancelText: t('common.cancel'),
    confirmColor: '#ff5252',
    success: (res) => {
      if (res.confirm) {
        userStore.logout()
      }
    }
  })
}

const navigateTo = (url) => {
  uni.navigateTo({ url })
}
</script>

<style lang="scss" scoped>
.settings-page {
  min-height: 100vh;
  background: #0a0e27;

  &__scroll {
    height: calc(100vh - var(--window-top));
  }

  &__group {
    margin: 24rpx 32rpx;
    background: #161b4a;
    border-radius: 24rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.1);
    overflow: hidden;
  }

  &__item {
    display: flex;
    align-items: center;
    padding: 28rpx 32rpx;
    position: relative;

    &:not(:last-child)::after {
      content: '';
      position: absolute;
      bottom: 0;
      left: 80rpx;
      right: 32rpx;
      height: 2rpx;
      background: rgba(255, 255, 255, 0.06);
    }

    &:active {
      background: rgba(255, 255, 255, 0.03);
    }

    &--logout {
      justify-content: center;
    }
  }

  &__item-icon {
    width: 40rpx;
    height: 40rpx;
    margin-right: 24rpx;
    flex-shrink: 0;

    &--security {
      border: 3rpx solid #7c4dff;
      border-radius: 50%;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 16rpx;
        height: 12rpx;
        border: 3rpx solid #7c4dff;
        border-radius: 4rpx;
      }
    }

    &--notify {
      border: 3rpx solid #00d4ff;
      border-radius: 50%;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 8rpx;
        height: 8rpx;
        background: #00d4ff;
        border-radius: 50%;
      }
    }

    &--privacy {
      border: 3rpx solid #00e676;
      border-radius: 50%;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%) rotate(-45deg);
        width: 14rpx;
        height: 8rpx;
        border-left: 3rpx solid #00e676;
        border-bottom: 3rpx solid #00e676;
      }
    }

    &--lang {
      border: 3rpx solid #ffab00;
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
        border: 2rpx solid #ffab00;
        border-radius: 50%;
      }
    }

    &--cache {
      border: 3rpx solid #00d4ff;
      border-radius: 8rpx;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 16rpx;
        height: 4rpx;
        background: #00d4ff;
        border-radius: 2rpx;
      }
    }

    &--about {
      border: 3rpx solid #7c4dff;
      border-radius: 50%;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 8rpx;
        height: 8rpx;
        background: #7c4dff;
        border-radius: 50%;
      }
    }

    &--terms {
      border: 3rpx solid #b388ff;
      border-radius: 8rpx;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 14rpx;
        height: 10rpx;
        border-bottom: 3rpx solid #b388ff;
      }
    }

    &--policy {
      border: 3rpx solid #00e676;
      border-radius: 8rpx;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 14rpx;
        height: 10rpx;
        border-bottom: 3rpx solid #00e676;
      }
    }
  }

  &__item-text {
    flex: 1;
    font-size: 28rpx;
    color: #ffffff;
  }

  &__item-value {
    font-size: 26rpx;
    color: #5a5e72;
    margin-right: 12rpx;
  }

  &__item-arrow {
    width: 12rpx;
    height: 12rpx;
    border-top: 3rpx solid #5a5e72;
    border-right: 3rpx solid #5a5e72;
    transform: rotate(45deg);
  }

  &__switch {
    transform: scale(0.8);
  }

  &__logout-text {
    font-size: 30rpx;
    color: #ff5252;
    font-weight: 500;
  }
}
</style>
