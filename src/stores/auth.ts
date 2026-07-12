import { defineStore } from 'pinia'
import { ref, computed } from 'vue'
import type { User } from '@/types'
import api from '@/utils/request'

export const useAuthStore = defineStore('auth', () => {
  const currentUser = ref<User | null>(null)
  const isLoggedIn = computed(() => currentUser.value !== null)
  const isAdmin = computed(() => currentUser.value?.role === 'admin')

  async function login(username: string, password: string): Promise<boolean> {
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      })
      const result = await res.json()
      if (result.success) {
        currentUser.value = result.data
        localStorage.setItem('rural_user', JSON.stringify(result.data))
        return true
      }
      return false
    } catch {
      return false
    }
  }

  function logout() {
    currentUser.value = null
    localStorage.removeItem('rural_user')
  }

  function checkLogin() {
    const stored = localStorage.getItem('rural_user')
    if (stored) {
      currentUser.value = JSON.parse(stored)
    }
  }

  return { currentUser, isLoggedIn, isAdmin, login, logout, checkLogin }
})


