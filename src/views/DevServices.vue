<template>
  <div>
    <section class="relative py-32 t-animated-gradient overflow-hidden">
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Development Services</span>
        <h1 class="text-5xl lg:text-6xl font-black t-text mt-4 mb-6">开发服务</h1>
        <p class="text-xl t-text-secondary max-w-2xl mx-auto">从网站建设到系统集成，提供全流程定制化开发解决方案</p>
      </div>
    </section>

    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-2 gap-8">
          <div v-for="svc in services" :key="svc.id"
            class="t-bg-card rounded-2xl t-border overflow-hidden card-hover group">
            <div class="h-3 t-gradient"></div>
            <div class="p-8">
              <div class="flex items-start space-x-4 mb-6">
                <div class="w-14 h-14 rounded-xl t-bg-secondary flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform">
                  <svg class="w-7 h-7 t-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5"/>
                  </svg>
                </div>
                <div>
                  <h3 class="text-xl font-bold t-text group-hover:t-text-primary transition-colors">{{ svc.title }}</h3>
                  <p class="t-text-primary text-sm font-medium mt-1">{{ svc.short_desc }}</p>
                </div>
              </div>
              <p class="t-text-secondary leading-relaxed mb-6">{{ svc.description }}</p>
              <div v-if="svc.features" class="space-y-2">
                <h4 class="text-sm font-semibold t-text">服务内容：</h4>
                <div class="grid grid-cols-2 gap-2">
                  <div v-for="f in svc.features.split('|')" :key="f" class="flex items-center space-x-2">
                    <svg class="w-4 h-4 t-text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                    </svg>
                    <span class="text-sm t-text-secondary">{{ f }}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="py-20 t-bg">
      <div class="max-w-4xl mx-auto px-4 text-center">
        <h2 class="text-3xl font-bold t-text mb-6">有开发需求？</h2>
        <p class="t-text-secondary mb-8">从需求分析到交付上线，全流程专业服务</p>
        <router-link to="/contact" class="inline-flex items-center px-8 py-4 t-gradient text-white font-bold rounded-xl hover:shadow-lg transition-all">
          立即咨询
        </router-link>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const services = ref([])

onMounted(async () => {
  try {
    services.value = await api.get('/services', { params: { category: 'dev' } })
  } catch (e) {
    console.error(e)
  }
})
</script>
