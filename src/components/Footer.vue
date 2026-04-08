<template>
  <footer class="t-bg t-text-secondary">
  <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
      <div class="lg:col-span-1">
        <div class="flex items-center space-x-3 mb-6">
          <div class="w-10 h-10 rounded-xl t-gradient flex items-center justify-center">
            <svg class="w-6 h-6 t-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z"/><path d="M12 22V12"/><path d="M3 7l9 5 9-5"/>
            </svg>
          </div>
          <span class="t-text font-bold text-lg">{{ settings.company_short_name || '幻城网安' }}</span>
        </div>
        <p class="text-sm leading-relaxed mb-6">{{ settings.company_short_name || '幻城网安' }} — {{ settings.company_slogan || '守护数字世界，筑牢安全防线' }}</p>
        <div class="flex space-x-4">
          <a href="#" class="w-10 h-10 rounded-lg t-bg-card hover:t-bg-primary transition-all flex items-center justify-center">
            <svg class="w-5 h-5 t-text-secondary" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
          </a>
        </div>
      </div>
      <div>
        <h3 class="t-text font-semibold text-lg mb-6">快速链接</h3>
        <ul class="space-y-3">
          <li><router-link to="/about" class="hover:t-text-primary transition-colors text-sm">关于我们</router-link></li>
          <li><router-link to="/services/security" class="hover:t-text-primary transition-colors text-sm">安全服务</router-link></li>
          <li><router-link to="/services/development" class="hover:t-text-primary transition-colors text-sm">开发服务</router-link></li>
          <li><router-link to="/cooperation" class="hover:t-text-primary transition-colors text-sm">校企合作</router-link></li>
          <li><router-link to="/training" class="hover:t-text-primary transition-colors text-sm">培训赋能</router-link></li>
          <li><router-link to="/cases" class="hover:t-text-primary transition-colors text-sm">成功案例</router-link></li>
        </ul>
      </div>
      <div>
        <h3 class="t-text font-semibold text-lg mb-6">核心业务</h3>
        <ul class="space-y-3">
          <li><span class="text-sm">网络安全评估</span></li>
          <li><span class="text-sm">渗透测试服务</span></li>
          <li><span class="text-sm">安全运维服务</span></li>
          <li><span class="text-sm">网站开发服务</span></li>
          <li><span class="text-sm">职业技能培训</span></li>
          <li><span class="text-sm">校企合作服务</span></li>
        </ul>
      </div>
      <div>
        <h3 class="t-text font-semibold text-lg mb-6">联系我们</h3>
        <ul class="space-y-4">
          <li class="flex items-start space-x-3">
            <svg class="w-5 h-5 t-text-primary mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
            </svg>
            <span class="text-sm">{{ settings.company_address || '新疆维吾尔自治区' }}</span>
          </li>
          <li class="flex items-center space-x-3">
            <svg class="w-5 h-5 t-text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
            </svg>
            <span class="text-sm">{{ settings.company_phone }}</span>
          </li>
          <li class="flex items-center space-x-3">
            <svg class="w-5 h-5 t-text-primary flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
            </svg>
            <span class="text-sm">{{ settings.company_email }}</span>
          </li>
        </ul>
      </div>
    </div>
    <div class="mt-12 pt-8 border-t t-border">
      <div class="flex flex-col md:flex-row items-center justify-between space-y-4 md:space-y-0">
        <p class="text-sm">&copy; {{ new Date().getFullYear() }} {{ settings.company_name || '新疆幻城网安科技有限责任公司' }}. All rights reserved.</p>
        <div class="flex items-center space-x-6 text-sm">
          <span v-if="settings.icp_number">{{ settings.icp_number }}</span>
          <router-link to="/admin/login" class="hover:t-text-primary transition-colors">管理后台</router-link>
        </div>
      </div>
    </div>
  </div>
</footer>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import api from '../api'

const settings = ref({})

onMounted(async () => {
  try {
    settings.value = await api.get('/settings')
  } catch (e) { console.error('Failed to load settings') }
})
</script>
