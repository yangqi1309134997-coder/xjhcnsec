<template>
  <div>
    <section class="relative py-32 t-animated-gradient overflow-hidden">
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">{{ getCategoryName(news.category) }}</span>
        <h1 class="text-4xl lg:text-5xl font-black t-text mt-4 mb-6">{{ news.title }}</h1>
        <div class="flex items-center justify-center space-x-6 t-text-secondary text-sm">
          <span>{{ formatDate(news.created_at) }}</span>
          <span v-if="news.author">{{ news.author }}</span>
          <span>{{ news.view_count }} 阅读</span>
        </div>
      </div>
    </section>

    <section class="py-16">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div v-if="news.cover_image" class="mb-10 rounded-2xl overflow-hidden">
          <img :src="news.cover_image" :alt="news.title" class="w-full">
        </div>
        <article class="prose prose-lg max-w-none text-gray-700 leading-relaxed" v-html="formatContent(news.content)"></article>

        <div class="mt-12 pt-8 border-t t-border">
          <router-link to="/news" class="inline-flex items-center text-primary-600 hover:text-primary-700 font-medium">
            <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 19l-7-7m0 0l7-7m-7 7h18"/>
            </svg>
            返回新闻列表
          </router-link>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../api'

const route = useRoute()
const news = ref({})

const getCategoryName = (cat) => {
  const map = { company: '公司动态', industry: '行业资讯', tech: '技术分享' }
  return map[cat] || '资讯'
}

const formatDate = (d) => d ? new Date(d).toLocaleDateString('zh-CN') : ''

const formatContent = (text) => {
  if (!text) return '<p>暂无内容</p>'
  const div = document.createElement('div')
  return text.split('\n').filter(p => p.trim()).map(p => {
    div.textContent = p
    return `<p>${div.innerHTML}</p>`
  }).join('')
}

onMounted(async () => {
  try {
    news.value = await api.get(`/news/${route.params.id}`)
  } catch (e) { console.error(e) }
})
</script>
