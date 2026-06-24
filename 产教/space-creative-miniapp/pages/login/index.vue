<template>
  <view class="login-page">
    <view class="login-page__stars">
      <view
        v-for="i in 50"
        :key="i"
        class="login-page__star"
        :class="'login-page__star--' + (i % 3)"
        :style="starStyle(i)"
      ></view>
    </view>
    <view class="login-page__planet login-page__planet--1"></view>
    <view class="login-page__planet login-page__planet--2"></view>
    <view class="login-page__planet login-page__planet--3"></view>

    <view class="login-page__lang" @tap="toggleLang">
      <text class="login-page__lang-text">{{ appStore.locale === 'zh' ? 'EN' : '中' }}</text>
    </view>

    <view class="login-page__content">
      <view class="login-page__logo">
        <view class="login-page__logo-icon">
          <view class="login-page__logo-ring"></view>
          <view class="login-page__logo-core"></view>
        </view>
        <text class="login-page__title">{{ $t('login.title') }}</text>
        <text class="login-page__subtitle">{{ $t('login.subtitle') }}</text>
      </view>

      <view class="login-page__form">
        <view class="login-page__wx-btn" @tap="handleWxLogin">
          <view class="login-page__wx-icon">
            <view class="login-page__wx-icon-chat"></view>
          </view>
          <text class="login-page__wx-text">{{ $t('login.wxLogin') }}</text>
        </view>

        <view class="login-page__divider">
          <view class="login-page__divider-line"></view>
          <text class="login-page__divider-text">{{ $t('login.phoneLogin') }}</text>
          <view class="login-page__divider-line"></view>
        </view>

        <view class="login-page__phone-form">
          <view class="login-page__input-wrap">
            <view class="login-page__input-icon login-page__input-icon--phone"></view>
            <input
              class="login-page__input"
              type="number"
              :maxlength="11"
              :placeholder="$t('login.phonePlaceholder')"
              placeholder-class="login-page__placeholder"
              v-model="phone"
            />
          </view>
          <view class="login-page__input-wrap login-page__input-wrap--code">
            <view class="login-page__input-icon login-page__input-icon--code"></view>
            <input
              class="login-page__input login-page__input--code"
              type="number"
              :maxlength="6"
              :placeholder="$t('login.codePlaceholder')"
              placeholder-class="login-page__placeholder"
              v-model="code"
            />
            <view
              class="login-page__code-btn"
              :class="{ 'login-page__code-btn--disabled': countdown > 0 }"
              @tap="handleGetCode"
            >
              <text class="login-page__code-btn-text">
                {{ countdown > 0 ? `${countdown}s` : $t('login.getCode') }}
              </text>
            </view>
          </view>
        </view>

        <view
          class="login-page__phone-btn"
          :class="{ 'login-page__phone-btn--disabled': !canPhoneLogin }"
          @tap="handlePhoneLogin"
        >
          <text class="login-page__phone-btn-text">{{ $t('login.phoneLogin') }}</text>
        </view>
      </view>

      <view class="login-page__agreement">
        <view class="login-page__checkbox" :class="{ 'login-page__checkbox--checked': agreed }" @tap="agreed = !agreed">
          <view v-if="agreed" class="login-page__checkbox-tick"></view>
        </view>
        <text class="login-page__agreement-text">
          {{ $t('login.agreement') }}
          <text class="login-page__agreement-link" @tap.stop="navigateToTerms">{{ $t('login.terms') }}</text>
          {{ $t('login.agreement') === 'I agree to the' ? ' and ' : '和' }}
          <text class="login-page__agreement-link" @tap.stop="navigateToPrivacy">{{ $t('login.privacy') }}</text>
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { useI18n } from 'vue-i18n'
import { useUserStore } from '@/store/user'
import { useAppStore } from '@/store/app'

const { t } = useI18n()
const userStore = useUserStore()
const appStore = useAppStore()

const phone = ref('')
const code = ref('')
const agreed = ref(false)
const countdown = ref(0)
let countdownTimer = null

const canPhoneLogin = computed(() => phone.value.length === 11 && code.value.length >= 4 && agreed.value)

const starStyle = (i) => {
  const top = Math.random() * 100
  const left = Math.random() * 100
  const size = 2 + Math.random() * 4
  const delay = Math.random() * 3
  return {
    top: `${top}%`,
    left: `${left}%`,
    width: `${size}rpx`,
    height: `${size}rpx`,
    animationDelay: `${delay}s`
  }
}

const toggleLang = () => {
  appStore.setLocale(appStore.locale === 'zh' ? 'en' : 'zh')
}

const startCountdown = () => {
  countdown.value = 60
  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(countdownTimer)
      countdownTimer = null
    }
  }, 1000)
}

const handleGetCode = () => {
  if (countdown.value > 0) return
  if (phone.value.length !== 11) {
    uni.showToast({ title: t('login.phonePlaceholder'), icon: 'none' })
    return
  }
  startCountdown()
  uni.showToast({ title: t('common.success'), icon: 'none' })
}

const handleWxLogin = async () => {
  if (!agreed.value) {
    uni.showToast({ title: t('login.agreement'), icon: 'none' })
    return
  }
  try {
    uni.showLoading({ title: t('login.logging') })
    await userStore.loginByWx()
    uni.hideLoading()
    uni.switchTab({ url: '/pages/index/index' })
  } catch (e) {
    uni.hideLoading()
    uni.showToast({ title: t('common.fail'), icon: 'none' })
  }
}

const handlePhoneLogin = async () => {
  if (!canPhoneLogin.value) return
  try {
    uni.showLoading({ title: t('login.logging') })
    await userStore.loginByPhone(phone.value, code.value)
    uni.hideLoading()
    uni.switchTab({ url: '/pages/index/index' })
  } catch (e) {
    uni.hideLoading()
    uni.showToast({ title: t('common.fail'), icon: 'none' })
  }
}

const navigateToTerms = () => {
  uni.navigateTo({ url: '/pagesA/settings/index?type=terms' })
}

const navigateToPrivacy = () => {
  uni.navigateTo({ url: '/pagesA/settings/index?type=privacy' })
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(180deg, #0a0e27 0%, #111640 50%, #0a0e27 100%);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  &__stars {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    z-index: 0;
  }

  &__star {
    position: absolute;
    background: #ffffff;
    border-radius: 50%;
    animation: twinkle 3s ease-in-out infinite;

    &--0 { animation-duration: 2s; }
    &--1 { animation-duration: 3s; }
    &--2 { animation-duration: 4s; }
  }

  &__planet {
    position: absolute;
    border-radius: 50%;
    z-index: 0;

    &--1 {
      width: 200rpx;
      height: 200rpx;
      top: 60rpx;
      right: -60rpx;
      background: radial-gradient(circle at 35% 35%, #7c4dff, #3a1f8e, #1a0e4a);
      box-shadow: 0 0 60rpx rgba(124, 77, 255, 0.4), inset -20rpx -20rpx 40rpx rgba(0, 0, 0, 0.5);
      animation: float 8s ease-in-out infinite;
    }

    &--2 {
      width: 80rpx;
      height: 80rpx;
      top: 200rpx;
      left: 60rpx;
      background: radial-gradient(circle at 35% 35%, #00d4ff, #0066aa, #003355);
      box-shadow: 0 0 40rpx rgba(0, 212, 255, 0.3);
      animation: float 6s ease-in-out infinite reverse;
    }

    &--3 {
      width: 40rpx;
      height: 40rpx;
      top: 160rpx;
      right: 200rpx;
      background: radial-gradient(circle at 35% 35%, #ffab00, #cc8800);
      box-shadow: 0 0 20rpx rgba(255, 171, 0, 0.3);
      animation: float 5s ease-in-out infinite;
    }
  }

  &__lang {
    position: absolute;
    top: 100rpx;
    right: 32rpx;
    z-index: 10;
    width: 72rpx;
    height: 48rpx;
    border-radius: 24rpx;
    border: 2rpx solid rgba(0, 212, 255, 0.4);
    background: rgba(0, 212, 255, 0.1);
    display: flex;
    align-items: center;
    justify-content: center;

    &-text {
      font-size: 24rpx;
      color: #00d4ff;
      font-weight: 600;
    }
  }

  &__content {
    position: relative;
    z-index: 1;
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 0 48rpx;
    padding-top: 260rpx;
  }

  &__logo {
    display: flex;
    flex-direction: column;
    align-items: center;
    margin-bottom: 80rpx;

    &-icon {
      width: 140rpx;
      height: 140rpx;
      position: relative;
      margin-bottom: 32rpx;
    }

    &-ring {
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      border: 4rpx solid rgba(0, 212, 255, 0.5);
      border-radius: 50%;
      animation: spin 10s linear infinite;

      &::after {
        content: '';
        position: absolute;
        top: -8rpx;
        left: 50%;
        transform: translateX(-50%);
        width: 16rpx;
        height: 16rpx;
        background: #00d4ff;
        border-radius: 50%;
        box-shadow: 0 0 16rpx rgba(0, 212, 255, 0.6);
      }
    }

    &-core {
      position: absolute;
      top: 30rpx;
      left: 30rpx;
      right: 30rpx;
      bottom: 30rpx;
      background: radial-gradient(circle at 40% 40%, #7c4dff, #4a2fb0);
      border-radius: 50%;
      box-shadow: 0 0 40rpx rgba(124, 77, 255, 0.5);
    }
  }

  &__title {
    font-size: 52rpx;
    font-weight: 700;
    color: #ffffff;
    letter-spacing: 8rpx;
    margin-bottom: 12rpx;
  }

  &__subtitle {
    font-size: 26rpx;
    color: #8b8fa3;
    letter-spacing: 4rpx;
  }

  &__form {
    width: 100%;
  }

  &__wx-btn {
    width: 100%;
    height: 96rpx;
    border-radius: 48rpx;
    background: linear-gradient(135deg, #07c160, #06ad56);
    display: flex;
    align-items: center;
    justify-content: center;
    box-shadow: 0 8rpx 32rpx rgba(7, 193, 96, 0.3);
    transition: all 0.3s ease;

    &:active {
      transform: scale(0.97);
      opacity: 0.9;
    }
  }

  &__wx-icon {
    width: 44rpx;
    height: 44rpx;
    margin-right: 16rpx;
    position: relative;

    &-chat {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      width: 36rpx;
      height: 30rpx;
      background: #ffffff;
      border-radius: 8rpx 8rpx 8rpx 2rpx;

      &::before {
        content: '';
        position: absolute;
        bottom: -8rpx;
        left: 6rpx;
        width: 0;
        height: 0;
        border-left: 8rpx solid #ffffff;
        border-right: 8rpx solid transparent;
        border-top: 8rpx solid #ffffff;
        border-bottom: 8rpx solid transparent;
      }

      &::after {
        content: '';
        position: absolute;
        top: 10rpx;
        left: 8rpx;
        width: 6rpx;
        height: 6rpx;
        background: #07c160;
        border-radius: 50%;
        box-shadow: 14rpx 0 0 #07c160;
      }
    }
  }

  &__wx-text {
    font-size: 32rpx;
    color: #ffffff;
    font-weight: 600;
  }

  &__divider {
    display: flex;
    align-items: center;
    margin: 48rpx 0 36rpx;

    &-line {
      flex: 1;
      height: 2rpx;
      background: rgba(255, 255, 255, 0.1);
    }

    &-text {
      font-size: 24rpx;
      color: #5a5e72;
      padding: 0 24rpx;
    }
  }

  &__phone-form {
    width: 100%;
  }

  &__input-wrap {
    width: 100%;
    height: 96rpx;
    border-radius: 48rpx;
    background: rgba(255, 255, 255, 0.06);
    border: 2rpx solid rgba(255, 255, 255, 0.1);
    display: flex;
    align-items: center;
    padding: 0 32rpx;
    margin-bottom: 24rpx;
    transition: border-color 0.3s ease;

    &:focus-within {
      border-color: rgba(0, 212, 255, 0.4);
    }

    &--code {
      padding-right: 12rpx;
    }
  }

  &__input-icon {
    width: 36rpx;
    height: 36rpx;
    margin-right: 20rpx;
    flex-shrink: 0;

    &--phone {
      border: 3rpx solid #8b8fa3;
      border-radius: 50%;
      position: relative;

      &::after {
        content: '';
        position: absolute;
        bottom: -10rpx;
        left: 50%;
        transform: translateX(-50%);
        width: 20rpx;
        height: 3rpx;
        background: #8b8fa3;
        border-radius: 2rpx;
      }
    }

    &--code {
      border: 3rpx solid #8b8fa3;
      border-radius: 8rpx;
      position: relative;

      &::before {
        content: '';
        position: absolute;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 16rpx;
        height: 16rpx;
        border: 3rpx solid #8b8fa3;
        border-radius: 50%;
      }

      &::after {
        content: '';
        position: absolute;
        bottom: -10rpx;
        left: 50%;
        transform: translateX(-50%);
        width: 20rpx;
        height: 3rpx;
        background: #8b8fa3;
        border-radius: 2rpx;
      }
    }
  }

  &__input {
    flex: 1;
    height: 96rpx;
    font-size: 28rpx;
    color: #ffffff;

    &--code {
      flex: 1;
    }
  }

  &__placeholder {
    color: #5a5e72;
    font-size: 28rpx;
  }

  &__code-btn {
    flex-shrink: 0;
    height: 64rpx;
    padding: 0 24rpx;
    border-radius: 32rpx;
    background: rgba(0, 212, 255, 0.15);
    border: 2rpx solid rgba(0, 212, 255, 0.3);
    display: flex;
    align-items: center;
    justify-content: center;

    &--disabled {
      opacity: 0.5;
      background: rgba(255, 255, 255, 0.05);
      border-color: rgba(255, 255, 255, 0.1);
    }

    &-text {
      font-size: 24rpx;
      color: #00d4ff;
      white-space: nowrap;
    }
  }

  &__phone-btn {
    width: 100%;
    height: 96rpx;
    border-radius: 48rpx;
    background: linear-gradient(135deg, #00d4ff, #7c4dff);
    display: flex;
    align-items: center;
    justify-content: center;
    margin-top: 16rpx;
    box-shadow: 0 8rpx 32rpx rgba(0, 212, 255, 0.3);
    transition: all 0.3s ease;

    &:active {
      transform: scale(0.97);
    }

    &--disabled {
      opacity: 0.4;
      box-shadow: none;
    }

    &-text {
      font-size: 32rpx;
      color: #ffffff;
      font-weight: 600;
    }
  }

  &__agreement {
    display: flex;
    align-items: flex-start;
    margin-top: 48rpx;
    padding: 0 8rpx;
  }

  &__checkbox {
    width: 32rpx;
    height: 32rpx;
    border-radius: 6rpx;
    border: 2rpx solid rgba(255, 255, 255, 0.2);
    background: rgba(255, 255, 255, 0.05);
    margin-right: 12rpx;
    margin-top: 4rpx;
    flex-shrink: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.3s ease;

    &--checked {
      background: linear-gradient(135deg, #00d4ff, #7c4dff);
      border-color: transparent;
    }
  }

  &__checkbox-tick {
    width: 14rpx;
    height: 8rpx;
    border-left: 3rpx solid #ffffff;
    border-bottom: 3rpx solid #ffffff;
    transform: rotate(-45deg);
    margin-top: -4rpx;
  }

  &__agreement-text {
    font-size: 22rpx;
    color: #5a5e72;
    line-height: 1.6;
  }

  &__agreement-link {
    color: #00d4ff;
  }
}

@keyframes twinkle {
  0%, 100% { opacity: 0.3; }
  50% { opacity: 1; }
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20rpx); }
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
</style>
