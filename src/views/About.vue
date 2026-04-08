<template>
  <div>
    <!-- Hero -->
    <section class="relative py-32 t-animated-gradient overflow-hidden">
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">About Us</span>
        <h1 class="text-5xl lg:text-6xl font-black t-text mt-4 mb-6">关于我们</h1>
        <p class="text-xl t-text-secondary max-w-2xl mx-auto">{{ settings.about_mission }}</p>
      </div>
    </section>

    <!-- Company Intro -->
    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Company Profile</span>
            <h2 class="text-4xl font-bold t-text mt-3 mb-8">{{ settings.company_name }}</h2>
            <div class="prose t-text-secondary leading-relaxed space-y-4" v-html="formatContent(settings.about_content)"></div>
          </div>
          <div class="space-y-6">
            <div class="rounded-2xl p-8 text-white relative overflow-hidden" :style="{background: 'var(--gradient-primary)'}">
              <div class="absolute inset-0 cyber-grid opacity-20"></div>
              <div class="relative">
                <h3 class="text-2xl font-bold mb-6 t-gradient-text">企业使命</h3>
                <p class="text-gray-300 leading-relaxed">{{ settings.about_mission }}</p>
              </div>
            </div>
            <div class="rounded-2xl p-8 text-white relative overflow-hidden" :style="{background: 'var(--gradient-primary)'}">
              <div class="absolute inset-0 cyber-grid opacity-20"></div>
              <div class="relative">
                <h3 class="text-2xl font-bold mb-6">企业愿景</h3>
                <p class="text-gray-300 leading-relaxed">{{ settings.about_vision }}</p>
              </div>
            </div>
            <div class="bg-gradient-to-br from-cyber-800 to-cyber-900 rounded-2xl p-8 text-white relative overflow-hidden">
              <div class="absolute inset-0 cyber-grid opacity-20"></div>
              <div class="relative">
                <h3 class="text-2xl font-bold mb-6">核心价值观</h3>
                <p class="text-gray-300 leading-relaxed text-lg font-semibold">{{ settings.about_values }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Business Scope -->
    <section class="py-24 t-section-light">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Business Scope</span>
          <h2 class="text-4xl font-bold t-text mt-3 mb-4">经营范围</h2>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div v-for="item in businessScope" :key="item" class="t-bg-card rounded-xl p-6 t-border card-hover flex items-start space-x-4">
            <div class="w-10 h-10 rounded-lg t-bg-secondary flex items-center justify-center flex-shrink-0">
              <svg class="w-5 h-5 t-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
              </svg>
            </div>
            <span class="t-text-secondary">{{ item }}</span>
          </div>
        </div>
      </div>
    </section>

    <!-- Team -->
    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Our Team</span>
          <h2 class="text-4xl font-bold t-text mt-3 mb-4">核心团队</h2>
          <p class="t-text-muted max-w-2xl mx-auto">经验丰富的安全专家和开发工程师组成的专业团队</p>
        </div>
        <div v-if="team.length" class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div v-for="member in team" :key="member.id" class="text-center group">
            <div class="w-32 h-32 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-cyber-100 to-primary-100 flex items-center justify-center group-hover:scale-105 transition-transform overflow-hidden">
              <img v-if="member.avatar" :src="member.avatar" :alt="member.name" class="w-full h-full object-cover">
              <svg v-else class="w-14 h-14 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"/>
              </svg>
            </div>
            <h3 class="text-lg font-bold t-text">{{ member.name }}</h3>
            <p class="t-text-primary text-sm font-medium">{{ member.title }}</p>
            <p v-if="member.description" class="t-text-secondary text-sm mt-2">{{ member.description }}</p>
          </div>
        </div>
        <div v-else class="text-center text-gray-400 py-12">
          <svg class="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/>
          </svg>
          <p>团队信息可在后台管理中添加</p>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api'

const settings = ref({})
const team = ref([])

const businessScope = computed(() => {
  const raw = settings.value.about_business_scope
  if (!raw) return ['互联网安全服务', '软件开发与销售', '信息技术咨询服务']
  return raw.split(',').map(s => s.trim()).filter(Boolean)
})

const formatContent = (text) => {
  if (!text) return ''
  const div = document.createElement('div')
  return text.split('\n').filter(p => p.trim()).map(p => {
    div.textContent = p
    return `<p>${div.innerHTML}</p>`
  }).join('')
}

onMounted(async () => {
  try {
    const [s, t] = await Promise.all([
      api.get('/settings'),
      api.get('/team')
    ])
    settings.value = s || {}
    team.value = Array.isArray(t) ? t : []
  } catch (e) {
    console.error(e)
  }
})
</script>
