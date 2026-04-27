import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import { login, register } from '@/api/auth'

export const useUserStore = defineStore('user', () => {
  const user = ref(null)
  const token = ref(null)

  const isLoggedIn = computed(() => !!user.value)
  const isBuyer = computed(() => user.value?.role === 'buyer')
  const isSeller = computed(() => user.value?.role === 'seller')

  const loadUser = () => {
    const savedUser = localStorage.getItem('user')
    if (savedUser) {
      user.value = JSON.parse(savedUser)
    }
  }

  const loginAction = async (data) => {
    const res = await login(data)
    if (res.success) {
      user.value = res.user
      localStorage.setItem('user', JSON.stringify(res.user))
      return res
    }
    return res
  }

  const registerAction = async (data) => {
    const res = await register(data)
    if (res.success) {
      user.value = res.user
      localStorage.setItem('user', JSON.stringify(res.user))
      return res
    }
    return res
  }

  const logout = () => {
    user.value = null
    localStorage.removeItem('user')
  }

  return {
    user,
    token,
    isLoggedIn,
    isBuyer,
    isSeller,
    loadUser,
    loginAction,
    registerAction,
    logout
  }
})
