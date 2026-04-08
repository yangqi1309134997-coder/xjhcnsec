<template>
  <div class="min-h-screen bg-dark-900 flex items-center justify-center p-4">
    <div class="w-full max-w-md">
      <div class="text-center mb-8">
        <div class="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-cyber-400 to-primary-600 flex items-center justify-center">
          <svg class="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z"/>
            <path d="M12 22V12"/><path d="M3 7l9 5 9-5"/>
          </svg>
        </div>
        <h1 class="text-2xl font-bold text-white">幻城网安后台管理</h1>
        <p class="text-gray-400 mt-2">请登录管理后台</p>
      </div>
      <div class="bg-dark-800 rounded-2xl border border-dark-700 p-8">
        <form @submit.prevent="handleLogin" class="space-y-6">
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">用户名</label>
            <input v-model="form.username" required type="text"
              class="w-full px-4 py-3 rounded-xl bg-dark-700 border border-dark-600 text-white placeholder-gray-500 focus:border-cyber-500 focus:ring-2 focus:ring-cyber-500/20 outline-none transition-all"
              placeholder="请输入用户名">
          </div>
          <div>
            <label class="block text-sm font-medium text-gray-300 mb-2">密码</label>
            <input v-model="form.password" required type="password"
              class="w-full px-4 py-3 rounded-xl bg-dark-700 border border-dark-600 text-white placeholder-gray-500 focus:border-cyber-500 focus:ring-2 focus:ring-cyber-500/20 outline-none transition-all"
              placeholder="请输入密码">
          </div>
          <div v-if="error" class="text-red-400 text-sm bg-red-400/10 rounded-lg p-3">{{ error }}</div>
          <button type="submit" :disabled="loading"
            class="w-full py-3 bg-gradient-to-r from-cyber-500 to-primary-600 text-white font-bold rounded-xl hover:shadow-lg transition-all disabled:opacity-50">
            {{ loading ? '登录中...' : '登 录' }}
          </button>
        </form>
      </div>
      <p class="text-center text-gray-500 text-xs mt-6">默认账号: admin / admin123</p>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import api from '../api'

const router = useRouter()
const form = ref({ username: '', password: '' })
const loading = ref(false)
const error = ref('')

const handleLogin = async () => {
  loading.value = true
  error.value = ''
  try {
    const res = await api.post('/auth/login', form.value)
    localStorage.setItem('hcnsec_token', res.token)
    router.push('/admin')
  } catch (e) {
    error.value = e.error || '登录失败，请重试'
  } finally {
    loading.value = false
  }
}
</script>
