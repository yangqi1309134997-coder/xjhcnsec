<template>
  <div>
    <section class="relative py-32 t-animated-gradient overflow-hidden">
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">School-Enterprise Cooperation</span>
        <h1 class="text-5xl lg:text-6xl font-black t-text mt-4 mb-6">校企合作</h1>
        <p class="text-xl t-text-secondary max-w-2xl mx-auto">产教深度融合，共育网安英才</p>
      </div>
    </section>

    <!-- Intro -->
    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Cooperation Model</span>
            <h2 class="text-4xl font-bold t-text mt-3 mb-8">产教融合模式</h2>
            <p class="t-text-secondary leading-relaxed mb-8">{{ settings.cooperation_intro }}</p>
          </div>
          <div class="space-y-4">
            <div v-for="item in cooperationItems" :key="item.title" class="t-bg-card rounded-xl p-6 t-border card-hover">
              <div class="flex items-start space-x-4">
                <div class="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" :class="item.bg">
                  <div v-html="item.icon" class="w-6 h-6"></div>
                </div>
                <div>
                  <h3 class="text-lg font-bold t-text mb-1">{{ item.title }}</h3>
                  <p class="t-text-secondary text-sm">{{ item.desc }}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Process -->
    <section class="py-24 t-section-dark">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Process</span>
          <h2 class="text-4xl font-bold t-text mt-3 mb-4">合作流程</h2>
        </div>
        <div class="grid md:grid-cols-4 gap-8">
          <div v-for="(step, i) in steps" :key="i" class="text-center">
            <div class="w-16 h-16 mx-auto mb-4 rounded-full bg-cyber-500/20 border border-cyber-500/30 flex items-center justify-center">
              <span class="text-cyber-400 font-bold text-xl">{{ i + 1 }}</span>
            </div>
            <h3 class="text-white font-bold mb-2">{{ step }}</h3>
          </div>
        </div>
      </div>
    </section>

    <!-- Partners -->
    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Partners</span>
          <h2 class="text-4xl font-bold t-text mt-3 mb-4">合作院校</h2>
        </div>
        <div class="grid md:grid-cols-3 lg:grid-cols-4 gap-6">
          <div v-for="p in universityPartners" :key="p.id"
            class="t-bg-card rounded-xl p-6 text-center t-border card-hover">
            <div class="w-16 h-16 mx-auto mb-3 rounded-xl bg-gradient-to-br from-cyber-50 to-primary-50 flex items-center justify-center">
              <svg class="w-8 h-8 text-primary-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342"/>
              </svg>
            </div>
            <h3 class="font-bold t-text">{{ p.name }}</h3>
            <p v-if="p.description" class="t-text-secondary text-sm mt-1">{{ p.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <section class="py-20 t-bg">
      <div class="max-w-4xl mx-auto px-4 text-center">
        <h2 class="text-3xl font-bold t-text mb-6">期待与您的院校合作</h2>
        <p class="t-text-secondary mb-8">携手共建网络安全人才培养体系</p>
        <router-link to="/contact" class="inline-flex items-center px-8 py-4 t-gradient text-white font-bold rounded-xl hover:shadow-lg transition-all">
          联系我们
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api'

const settings = ref({})
const partners = ref([])

const universityPartners = computed(() => partners.value.filter(p => p.category === 'university'))

const bgColors = ['bg-cyber-100', 'bg-primary-100', 'bg-purple-100', 'bg-green-100', 'bg-orange-100']
const iconColors = ['text-cyber-600', 'text-primary-600', 'text-purple-600', 'text-green-600', 'text-orange-600']
const defaultIcons = [
  '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347"/></svg>',
  '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M8.25 3v1.5M4.5 8.25H3m18 0h-1.5M4.5 12H3m18 0h-1.5m-15 3.75H3m18 0h-1.5M8.25 19.5V21M12 3v1.5m0 15V21m3.75-18v1.5m0 15V21m-9-1.5h10.5a2.25 2.25 0 002.25-2.25V6.75a2.25 2.25 0 00-2.25-2.25H6.75A2.25 2.25 0 004.5 6.75v10.5a2.25 2.25 0 002.25 2.25z"/></svg>',
  '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>',
  '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0"/></svg>',
  '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M18.75 4.236c.982.143 1.954.317 2.916.52A6.003 6.003 0 0016.27 9.728M18.75 4.236V4.5c0 2.108-.966 3.99-2.48 5.228m0 0a6.003 6.003 0 01-4.52.472"/></svg>'
]

const cooperationItems = computed(() => {
  const raw = settings.value.coop_items
  if (!raw) return []
  return raw.split(',').map((item, i) => {
    const parts = item.split('|')
    return {
      title: parts[0] || '',
      desc: parts[1] || '',
      icon: defaultIcons[i % defaultIcons.length],
      bg: bgColors[i % bgColors.length]
    }
  })
})

const steps = computed(() => {
  const raw = settings.value.coop_steps
  if (!raw) return ['需求沟通', '方案制定', '签约实施', '持续服务']
  return raw.split(',').map(s => s.trim()).filter(Boolean)
})

onMounted(async () => {
  try {
    const [s, p] = await Promise.all([api.get('/settings'), api.get('/partners')])
    settings.value = s || {}
    partners.value = Array.isArray(p) ? p : []
  } catch (e) { console.error(e) }
})
</script>
