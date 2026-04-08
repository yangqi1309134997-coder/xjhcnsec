<template>
  <div>
    <section class="relative py-32 t-animated-gradient overflow-hidden">
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Success Cases</span>
        <h1 class="text-5xl lg:text-6xl font-black t-text mt-4 mb-6">成功案例</h1>
        <p class="text-xl t-text-secondary max-w-2xl mx-auto">以实力赢得客户信赖</p>
      </div>
    </section>

    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid md:grid-cols-2 gap-8">
          <div v-for="c in cases" :key="c.id" class="t-bg-card rounded-2xl overflow-hidden t-border card-hover group">
            <div class="h-52 relative overflow-hidden" :style="{background: 'var(--gradient-primary)'}">
              <img v-if="c.image" :src="c.image" :alt="c.title" class="w-full h-full object-cover">
              <template v-else>
                <div class="absolute inset-0 cyber-grid opacity-20"></div>
                <div class="absolute inset-0 flex items-center justify-center">
                  <div class="text-center">
                    <div class="w-20 h-20 mx-auto mb-3 rounded-2xl bg-cyber-500/20 flex items-center justify-center">
                      <svg class="w-10 h-10 text-cyber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.745 3.745 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"/>
                      </svg>
                    </div>
                    <span v-if="c.client" class="text-cyber-400 text-sm">{{ c.client }}</span>
                  </div>
                </div>
              </template>
            </div>
            <div class="p-8">
              <span v-if="c.category" :class="['px-3 py-1 rounded-full text-xs font-medium mb-4 inline-block', c.category === 'security' ? 'bg-cyber-100 text-cyber-700' : 'bg-primary-100 text-primary-700']">
                {{ c.category === 'security' ? '安全服务' : '开发服务' }}
              </span>
              <h3 class="text-xl font-bold t-text mb-3 group-hover:t-text-primary transition-colors">{{ c.title }}</h3>
              <p class="t-text-secondary leading-relaxed mb-4">{{ c.description }}</p>
              <p v-if="c.content" class="t-text-secondary text-sm leading-relaxed mb-4">{{ c.content }}</p>
              <div v-if="c.result" class="flex items-center text-cyber-600 font-medium">
                <svg class="w-5 h-5 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                {{ c.result }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const cases = ref([])

onMounted(async () => {
  try {
    cases.value = await api.get('/cases')
  } catch (e) { console.error(e) }
})
</script>
