<template>
  <div>
    <section class="relative py-32 t-animated-gradient overflow-hidden">
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">All Services</span>
        <h1 class="text-5xl lg:text-6xl font-black t-text mt-4 mb-6">全部服务</h1>
        <p class="text-xl t-text-secondary max-w-2xl mx-auto">网络安全与软件开发一站式服务</p>
      </div>
    </section>
    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex flex-wrap gap-3 mb-12 justify-center">
          <button @click="activeCategory = 'all'" :class="['px-6 py-2 rounded-full font-medium transition-all', activeCategory === 'all' ? 't-gradient text-white' : 't-bg-card t-text-secondary hover:t-bg-primary hover:text-white']">全部</button>
          <button @click="activeCategory = 'security'" :class="['px-6 py-2 rounded-full font-medium transition-all', activeCategory === 'security' ? 't-gradient text-white' : 't-bg-card t-text-secondary hover:t-bg-primary hover:text-white']">安全服务</button>
          <button @click="activeCategory = 'dev'" :class="['px-6 py-2 rounded-full font-medium transition-all', activeCategory === 'dev' ? 't-gradient text-white' : 't-bg-card t-text-secondary hover:t-bg-primary hover:text-white']">开发服务</button>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div v-for="svc in filteredServices" :key="svc.id" class="t-bg-card rounded-2xl p-8 t-border card-hover">
            <div class="flex items-center space-x-3 mb-4">
              <span class="px-3 py-1 rounded-full text-xs font-medium t-bg-secondary t-text-primary">
                {{ svc.category === 'security' ? '安全服务' : '开发服务' }}
              </span>
            </div>
            <h3 class="text-xl font-bold t-text mb-3">{{ svc.title }}</h3>
            <p class="t-text-secondary text-sm leading-relaxed">{{ svc.description }}</p>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api'

const services = ref([])
const activeCategory = ref('all')

const filteredServices = computed(() => {
  if (activeCategory.value === 'all') return services.value
  return services.value.filter(s => s.category === activeCategory.value)
})

onMounted(async () => {
  try {
    services.value = await api.get('/services')
  } catch (e) { console.error(e) }
})
</script>
