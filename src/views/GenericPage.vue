<template>
  <div>
    <section class="relative py-32 t-animated-gradient overflow-hidden">
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h1 class="text-5xl lg:text-6xl font-black t-text mt-4 mb-6">{{ page.title }}</h1>
        <p v-if="page.subtitle" class="text-xl t-text-secondary max-w-2xl mx-auto">{{ page.subtitle }}</p>
      </div>
    </section>
    <section class="py-24">
      <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div v-if="page.content" class="prose prose-lg max-w-none" v-html="page.content"></div>
        <div v-else class="text-center t-text-muted py-20">
          <p>页面内容正在建设中...</p>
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
const page = ref({ title: '', subtitle: '', content: '' })

onMounted(async () => {
  try {
    const slug = route.params.slug
    if (slug) {
      const data = await api.get(`/pages/${slug}`)
      page.value = data
    }
  } catch (e) {
    // Page not found - use route path to generate title
    const path = route.path
    page.value = {
      title: decodeURIComponent(path.split('/').pop() || '页面').replace(/-/g, ' '),
      subtitle: '',
      content: ''
    }
  }
})
</script>
