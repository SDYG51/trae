import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { setToken, setUserInfo, removeToken, removeUserInfo, getToken, getUserInfo as getUserInfoStorage } from '@/utils/auth'

export const useUserStore = defineStore('user', () => {
  const token = ref(getToken() || '')
  const userInfo = ref(getUserInfoStorage() || {})
  const isLoggedIn = computed(() => !!token.value)
  const isDesigner = computed(() => userInfo.value.role === 'designer')
  const isBrand = computed(() => userInfo.value.role === 'brand')

  async function loginByWx() {
    const loginRes = await new Promise((resolve, reject) => {
      uni.login({
        provider: 'weixin',
        success: resolve,
        fail: reject
      })
    })

    const mockUser = {
      token: 'mock_token_' + Date.now(),
      userInfo: {
        openid: 'mock_openid',
        nickname: '航天创作者',
        avatar: '',
        phone: '',
        role: 'designer',
        _id: 'mock_id'
      }
    }

    token.value = mockUser.token
    userInfo.value = mockUser.userInfo
    setToken(mockUser.token)
    setUserInfo(mockUser.userInfo)
    return mockUser
  }

  async function loginByPhone(phone, code) {
    const mockUser = {
      token: 'mock_token_' + Date.now(),
      userInfo: {
        nickname: '航天创作者',
        avatar: '',
        phone: phone,
        role: 'designer',
        _id: 'mock_id'
      }
    }

    token.value = mockUser.token
    userInfo.value = mockUser.userInfo
    setToken(mockUser.token)
    setUserInfo(mockUser.userInfo)
    return mockUser
  }

  async function getUserInfo() {
    return userInfo.value
  }

  async function updateUserInfo(data) {
    userInfo.value = { ...userInfo.value, ...data }
    setUserInfo(userInfo.value)
    return userInfo.value
  }

  function switchRole(role) {
    userInfo.value = { ...userInfo.value, role }
    setUserInfo(userInfo.value)
  }

  function logout() {
    token.value = ''
    userInfo.value = {}
    removeToken()
    removeUserInfo()
    uni.reLaunch({ url: '/pages/login/index' })
  }

  return {
    token,
    userInfo,
    isLoggedIn,
    isDesigner,
    isBrand,
    loginByWx,
    loginByPhone,
    getUserInfo,
    updateUserInfo,
    switchRole,
    logout
  }
})
