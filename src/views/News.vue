<template>
  <div>
    <section class="relative py-32 t-animated-gradient overflow-hidden">
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">News & Insights</span>
        <h1 class="text-5xl lg:text-6xl font-black t-text mt-4 mb-6">新闻资讯</h1>
        <p class="text-xl t-text-secondary max-w-2xl mx-auto">了解最新行业动态和公司新闻</p>
      </div>
    </section>

    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-wrap gap-3 mb-12">
          <button @click="activeCategory = ''" :class="['px-5 py-2 rounded-full text-sm font-medium transition-all', !activeCategory ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200']">全部</button>
          <button @click="activeCategory = 'company'" :class="['px-5 py-2 rounded-full text-sm font-medium transition-all', activeCategory === 'company' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200']">公司动态</button>
          <button @click="activeCategory = 'industry'" :class="['px-5 py-2 rounded-full text-sm font-medium transition-all', activeCategory === 'industry' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200']">行业资讯</button>
          <button @click="activeCategory = 'tech'" :class="['px-5 py-2 rounded-full text-sm font-medium transition-all', activeCategory === 'tech' ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200']">技术分享</button>
        </div>

        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <router-link v-for="item in newsList" :key="item.id" :to="`/news/${item.id}`"
            class="t-bg-card rounded-2xl t-border overflow-hidden card-hover group">
            <div class="h-48 relative overflow-hidden" :style="{background: 'var(--gradient-primary)'}">
              <img v-if="item.cover_image" :src="item.cover_image" :alt="item.title" class="w-full h-full object-cover">
              <div v-else class="absolute inset-0 flex items-center justify-center">
                <svg class="w-12 h-12 text-cyber-500/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M12 7.5h1.5m-1.5 3h1.5m-7.5 3h7.5m-7.5 3h7.5m3-9h3.375c.621 0 1.125.504 1.125 1.125V18a2.25 2.25 0 01-2.25 2.25M16.5 7.5V18a2.25 2.25 0 002.25 2.25M16.5 7.5V4.875c0-.621-.504-1.125-1.125-1.125H4.125C3.504 3.75 3 4.254 3 4.875V18a2.25 2.25 0 002.25 2.25h13.5M6 7.5h3v3H6v-3z"/>
                </svg>
              </div>
              <div class="absolute top-4 left-4">
                <span class="px-3 py-1 bg-cyber-500/90 text-white rounded-full text-xs font-medium">{{ getCategoryName(item.category) }}</span>
              </div>
            </div>
            <div class="p-6">
              <h3 class="text-lg font-bold t-text mb-2 group-hover:t-text-primary transition-colors line-clamp-2">{{ item.title }}</h3>
              <p v-if="item.summary" class="t-text-secondary text-sm leading-relaxed line-clamp-2 mb-4">{{ item.summary }}</p>
              <div class="flex items-center justify-between text-xs text-gray-400">
                <span>{{ formatDate(item.created_at) }}</span>
                <span class="flex items-center">
                  <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                  </svg>
                  {{ item.view_count }}
                </span>
              </div>
            </div>
          </router-link>
        </div>

        <div v-if="total > limit" class="flex justify-center mt-12">
          <div class="flex space-x-2">
            <button v-for="p in totalPages" :key="p" @click="loadPage(p)"
              :class="['px-4 py-2 rounded-lg text-sm font-medium transition-all', page === p ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200']">
              {{ p }}
            </button>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, watch, onMounted } from 'vue'
import api from '../api'

const newsList = ref([])
const activeCategory = ref('')
const page = ref(1)
const limit = 9
const total = ref(0)

const totalPages = computed(() => Math.ceil(total.value / limit))

const getCategoryName = (cat) => {
  const map = { company: '公司动态', industry: '行业资讯', tech: '技术分享' }
  return map[cat] || '资讯'
}

const formatDate = (d) => {
  if (!d) return ''
  return new Date(d).toLocaleDateString('zh-CN')
}

const loadPage = async (p) => {
  page.value = p
  await loadData()
}

const loadData = async () => {
  try {
    const params = { page: page.value, limit }
    if (activeCategory.value) params.category = activeCategory.value
    const res = await api.get('/news', { params })
    newsList.value = res.list
    total.value = res.total
  } catch (e) { console.error(e) }
}

watch(activeCategory, () => { page.value = 1; loadData() })
onMounted(loadData)
</script>
