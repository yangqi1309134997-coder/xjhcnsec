<template>
  <div>
    <section class="relative py-32 t-animated-gradient overflow-hidden">
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Training & Empowerment</span>
        <h1 class="text-5xl lg:text-6xl font-black t-text mt-4 mb-6">培训赋能</h1>
        <p class="text-xl t-text-secondary max-w-2xl mx-auto">{{ settings.training_intro }}</p>
      </div>
    </section>

    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-4xl font-bold mb-4 t-text">培训课程体系</h2>
        </div>
        <div class="grid lg:grid-cols-2 gap-8">
          <div v-for="course in courses" :key="course.id"
            class="t-bg-card rounded-2xl t-border overflow-hidden card-hover group">
            <div class="h-2 t-gradient"></div>
            <div class="p-8">
              <div class="flex items-center space-x-3 mb-4">
                <span :class="['px-3 py-1 rounded-full text-xs font-medium', getCategoryStyle(course.category)]">
                  {{ getCategoryName(course.category) }}
                </span>
                <span v-if="course.duration" class="t-text-secondary text-xs flex items-center">
                  <svg class="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                  {{ course.duration }}
                </span>
              </div>
              <!-- Video Player -->
              <div v-if="course.video_url" class="video-container mb-4">
                <iframe v-if="course.video_url.includes('bilibili')"
                  :src="course.video_url"
                  allowfullscreen
                  sandbox="allow-top-navigation allow-same-origin allow-forms allow-scripts">
                </iframe>
                <video v-else controls preload="metadata">
                  <source :src="course.video_url" type="video/mp4">
                </video>
              </div>
              <h3 class="text-xl font-bold t-text mb-3 group-hover:t-text-primary transition-colors">{{ course.title }}</h3>
              <p class="t-text-secondary text-sm leading-relaxed mb-4">{{ course.description }}</p>
              <p class="t-text-secondary text-sm leading-relaxed mb-4">{{ course.content }}</p>
              <div v-if="course.target_audience" class="mb-4">
                <span class="text-xs font-medium t-text-secondary">适合人群：{{ course.target_audience }}</span>
              </div>
              <div v-if="course.features" class="flex flex-wrap gap-2">
                <span v-for="f in course.features.split('|')" :key="f"
                  class="px-3 py-1 t-bg-secondary t-text-primary rounded-full text-xs font-medium">{{ f }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Training advantages -->
    <section class="py-24 t-section-dark">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <h2 class="text-4xl font-bold text-white mb-4">培训优势</h2>
        </div>
        <div class="grid md:grid-cols-3 gap-8">
          <div v-for="adv in advantages" :key="adv.title" class="t-glass rounded-2xl p-8 text-center">
            <div class="w-16 h-16 mx-auto mb-4 rounded-xl flex items-center justify-center" :style="{backgroundColor: 'rgba(var(--color-primary-rgb, 249,115,22), 0.2)'}">
              <div v-html="adv.icon" class="w-8 h-8 text-cyber-400"></div>
            </div>
            <h3 class="text-white font-bold text-lg mb-2">{{ adv.title }}</h3>
            <p class="text-gray-400 text-sm">{{ adv.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="py-20 t-bg">
      <div class="max-w-4xl mx-auto px-4 text-center">
        <h2 class="text-3xl font-bold t-text mb-6">开启您的安全学习之旅</h2>
        <p class="t-text-secondary mb-8">专业师资、系统课程、实战训练</p>
        <router-link to="/contact" class="inline-flex items-center px-8 py-4 t-gradient text-white font-bold rounded-xl hover:shadow-lg transition-all">
          报名咨询
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api'

const settings = ref({})
const courses = ref([])

const getCategoryName = (cat) => {
  const map = { competition: '竞赛培训', teacher: '师资培训', enterprise: '企业培训' }
  return map[cat] || cat
}
const getCategoryStyle = (cat) => {
  const map = { competition: 'bg-red-100 text-red-700', teacher: 'bg-blue-100 text-blue-700', enterprise: 'bg-green-100 text-green-700' }
  return map[cat] || 'bg-gray-100 text-gray-700'
}

const advantages = computed(() => [
  { title: settings.value.train_adv_1_title || '实战师资', desc: settings.value.train_adv_1_desc || '由一线安全专家和竞赛金牌教练组成师资团队', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>' },
  { title: settings.value.train_adv_2_title || '系统课程', desc: settings.value.train_adv_2_desc || '从基础到进阶的系统化课程体系，覆盖竞赛核心知识点', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25"/></svg>' },
  { title: settings.value.train_adv_3_title || '实战环境', desc: settings.value.train_adv_3_desc || '搭建全真模拟靶场和竞赛环境，学以致用', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M5.25 14.25h13.5m-13.5 0a3 3 0 01-3-3m3 3a3 3 0 100 6h13.5a3 3 0 100-6m-16.5-3a3 3 0 013-3h13.5a3 3 0 013 3m-19.5 0a4.5 4.5 0 01.9-2.7L5.737 5.1a3.375 3.375 0 012.7-1.35h7.126c1.062 0 2.062.5 2.7 1.35l2.587 3.45a4.5 4.5 0 01.9 2.7m0 0a3 3 0 01-3 3m0 3h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008zm-3 6h.008v.008h-.008v-.008zm0-6h.008v.008h-.008v-.008z"/></svg>' }
])

onMounted(async () => {
  try {
    const [s, c] = await Promise.all([api.get('/settings'), api.get('/training')])
    settings.value = s || {}
    courses.value = Array.isArray(c) ? c : []
  } catch (e) { console.error(e) }
})
</script>
