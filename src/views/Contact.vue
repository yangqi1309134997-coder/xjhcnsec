<template>
  <div>
    <section class="relative py-32 t-animated-gradient overflow-hidden">
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Contact Us</span>
        <h1 class="text-5xl lg:text-6xl font-black t-text mt-4 mb-6">联系我们</h1>
        <p class="text-xl t-text-secondary max-w-2xl mx-auto">期待与您的合作，随时为您提供专业服务</p>
      </div>
    </section>

    <section class="py-24">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid lg:grid-cols-3 gap-12">
          <!-- Contact Info -->
          <div class="space-y-8">
            <div>
              <h2 class="text-2xl font-bold t-text mb-6">联系方式</h2>
              <div class="space-y-6">
                <div class="flex items-start space-x-4">
                  <div class="w-12 h-12 rounded-xl t-bg-secondary flex items-center justify-center flex-shrink-0">
                    <svg class="w-6 h-6 t-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/>
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z"/>
                    </svg>
                  </div>
                  <div>
                    <h3 class="font-semibold t-text">公司地址</h3>
                    <p class="t-text-secondary text-sm mt-1">{{ settings.company_address }}</p>
                  </div>
                </div>
                <div class="flex items-start space-x-4">
                  <div class="w-12 h-12 rounded-xl t-bg-secondary flex items-center justify-center flex-shrink-0">
                    <svg class="w-6 h-6 t-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"/>
                    </svg>
                  </div>
                  <div>
                    <h3 class="font-semibold t-text">联系电话</h3>
                    <p class="t-text-secondary text-sm mt-1">{{ settings.company_phone }}</p>
                  </div>
                </div>
                <div class="flex items-start space-x-4">
                  <div class="w-12 h-12 rounded-xl t-bg-secondary flex items-center justify-center flex-shrink-0">
                    <svg class="w-6 h-6 t-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"/>
                    </svg>
                  </div>
                  <div>
                    <h3 class="font-semibold t-text">电子邮箱</h3>
                    <p class="t-text-secondary text-sm mt-1">{{ settings.company_email }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Contact Form -->
          <div class="lg:col-span-2">
            <div class="t-bg-card rounded-2xl t-border p-8 lg:p-10">
              <h2 class="text-2xl font-bold t-text mb-8">在线留言</h2>
              <form @submit.prevent="submitForm" class="space-y-6">
                <div class="grid md:grid-cols-2 gap-6">
                  <div>
                    <label class="block text-sm font-medium t-text-secondary mb-2">姓名 *</label>
                    <input v-model="form.name" required type="text"
                      class="w-full px-4 py-3 rounded-xl t-border focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all t-bg t-text"
                      placeholder="请输入您的姓名">
                  </div>
                  <div>
                    <label class="block text-sm font-medium t-text-secondary mb-2">电话</label>
                    <input v-model="form.phone" type="tel"
                      class="w-full px-4 py-3 rounded-xl t-border focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all t-bg t-text"
                      placeholder="请输入联系电话">
                  </div>
                </div>
                <div class="grid md:grid-cols-2 gap-6">
                  <div>
                    <label class="block text-sm font-medium t-text-secondary mb-2">邮箱</label>
                    <input v-model="form.email" type="email"
                      class="w-full px-4 py-3 rounded-xl t-border focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all t-bg t-text"
                      placeholder="请输入邮箱地址">
                  </div>
                  <div>
                    <label class="block text-sm font-medium t-text-secondary mb-2">公司名称</label>
                    <input v-model="form.company" type="text"
                      class="w-full px-4 py-3 rounded-xl t-border focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all t-bg t-text"
                      placeholder="请输入公司名称">
                  </div>
                </div>
                <div>
                  <label class="block text-sm font-medium t-text-secondary mb-2">留言内容 *</label>
                  <textarea v-model="form.message" required rows="5"
                    class="w-full px-4 py-3 rounded-xl t-border focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 outline-none transition-all resize-none t-bg t-text"
                    placeholder="请描述您的需求或问题"></textarea>
                </div>
                <button type="submit" :disabled="submitting"
                  class="w-full py-4 t-gradient text-white font-bold rounded-xl hover:shadow-lg hover:shadow-primary-500/25 transition-all disabled:opacity-50">
                  {{ submitting ? '提交中...' : '提交留言' }}
                </button>
              </form>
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

const settings = ref({})
const form = ref({ name: '', phone: '', email: '', company: '', message: '' })
const submitting = ref(false)

const submitForm = async () => {
  if (submitting.value) return
  submitting.value = true
  try {
    await api.post('/contact', form.value)
    alert('留言提交成功！我们会尽快联系您。')
    form.value = { name: '', phone: '', email: '', company: '', message: '' }
  } catch (e) {
    alert('提交失败，请稍后重试。')
  } finally {
    submitting.value = false
  }
}

onMounted(async () => {
  try {
    settings.value = await api.get('/settings')
  } catch (e) { console.error(e) }
})
</script>
