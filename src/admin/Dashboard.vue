<template>
  <div>
    <h1 class="text-2xl font-bold text-white mb-8">仪表盘</h1>
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      <div v-for="stat in statCards" :key="stat.label" class="bg-dark-800 rounded-xl border border-dark-700 p-6">
        <div class="flex items-center justify-between mb-4">
          <el-icon :style="{ color: stat.color }" class="text-2xl"><component :is="stat.icon" /></el-icon>
        </div>
        <div class="text-3xl font-bold text-white mb-1">{{ stat.value }}</div>
        <div class="text-gray-400 text-sm">{{ stat.label }}</div>
      </div>
    </div>
    <div class="bg-dark-800 rounded-xl border border-dark-700 p-6">
      <h2 class="text-lg font-bold text-white mb-4">快捷操作</h2>
      <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <router-link to="/admin/news" class="flex items-center space-x-3 p-4 bg-dark-700 rounded-xl hover:bg-dark-600 transition-colors">
          <el-icon class="text-cyber-400 text-xl"><Document /></el-icon>
          <span class="text-white text-sm">发布新闻</span>
        </router-link>
        <router-link to="/admin/services" class="flex items-center space-x-3 p-4 bg-dark-700 rounded-xl hover:bg-dark-600 transition-colors">
          <el-icon class="text-primary-400 text-xl"><Menu /></el-icon>
          <span class="text-white text-sm">管理服务</span>
        </router-link>
        <router-link to="/admin/banners" class="flex items-center space-x-3 p-4 bg-dark-700 rounded-xl hover:bg-dark-600 transition-colors">
          <el-icon class="text-orange-400 text-xl"><PictureFilled /></el-icon>
          <span class="text-white text-sm">管理轮播图</span>
        </router-link>
        <router-link to="/admin/settings" class="flex items-center space-x-3 p-4 bg-dark-700 rounded-xl hover:bg-dark-600 transition-colors">
          <el-icon class="text-green-400 text-xl"><Setting /></el-icon>
          <span class="text-white text-sm">网站设置</span>
        </router-link>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const stats = ref({})
const statCards = ref([])

onMounted(async () => {
  try {
    const data = await api.get('/stats')
    stats.value = data
    statCards.value = [
      { label: '轮播图', value: data.banners, icon: 'PictureFilled', color: '#06b6d4' },
      { label: '服务项目', value: data.services, icon: 'Menu', color: '#3b82f6' },
      { label: '新闻文章', value: data.news, icon: 'Document', color: '#10b981' },
      { label: '未读留言', value: data.contacts, icon: 'ChatDotRound', color: '#f59e0b' },
      { label: '培训课程', value: data.training, icon: 'Reading', color: '#8b5cf6' },
      { label: '成功案例', value: data.cases, icon: 'Trophy', color: '#ef4444' },
      { label: '合作伙伴', value: data.partners, icon: 'Connection', color: '#ec4899' },
      { label: '团队成员', value: data.team, icon: 'User', color: '#14b8a6' }
    ]
  } catch (e) { console.error(e) }
})
</script>
