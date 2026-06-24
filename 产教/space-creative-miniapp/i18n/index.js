import { createI18n } from 'vue-i18n'
import zh from './zh'
import en from './en'

let locale = 'zh'
try {
  const stored = uni.getStorageSync('locale')
  if (stored) locale = stored
} catch (e) {}

const i18n = createI18n({
  locale,
  fallbackLocale: 'zh',
  legacy: true,
  globalInjection: true,
  messages: {
    zh,
    en
  }
})

export default i18n
