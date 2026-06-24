import { defineStore } from 'pinia'
import { ref } from 'vue'
import { setLocale as setLocaleStorage, getLocale as getLocaleStorage } from '@/utils/auth'

export const useAppStore = defineStore('app', () => {
  const locale = ref(getLocaleStorage() || 'zh')
  const loading = ref(false)

  function setLocale(lang) {
    locale.value = lang
    setLocaleStorage(lang)
    try {
      const i18n = require('@/i18n').default
      i18n.locale = lang
    } catch (e) {
      console.warn('setLocale error', e)
    }
  }

  function setLoading(val) {
    loading.value = val
  }

  return {
    locale,
    loading,
    setLocale,
    setLoading
  }
})
