<template>
  <div>
    <!-- Hero Section -->
    <section class="relative min-h-screen t-animated-gradient overflow-hidden flex items-center">
      <!-- Banner video if set -->
      <video v-if="settings.hero_bg_video" autoplay muted loop playsinline class="banner-video">
        <source :src="settings.hero_bg_video" type="video/mp4">
      </video>
      <!-- Particles -->
      <div class="absolute inset-0 overflow-hidden">
        <div v-for="i in 20" :key="i" class="particle" :style="particleStyle(i)"></div>
      </div>
      <div class="absolute inset-0 cyber-grid opacity-30"></div>
      <div class="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80"></div>

      <div class="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-32 w-full">
        <div class="grid lg:grid-cols-2 gap-12 items-center">
          <div class="animate-fade-in">
            <div class="inline-flex items-center space-x-2 t-glass rounded-full px-4 py-2 mb-8">
              <span class="w-2 h-2 rounded-full t-bg-primary animate-pulse"></span>
              <span class="t-text-primary text-sm font-medium">{{ settings.hero_tag || '网络安全解决方案提供商' }}</span>
            </div>
            <h1 class="hero-title text-5xl lg:text-7xl font-black t-text leading-tight mb-6">
              {{ settings.hero_title || '守护数字世界' }}
              <br>
              <span class="t-gradient-text">{{ settings.hero_title_highlight || '筑牢安全防线' }}</span>
            </h1>
            <p class="hero-subtitle text-xl t-text-secondary leading-relaxed mb-10 max-w-lg">
              {{ settings.hero_subtitle || '专业的网络安全服务商，为您提供全方位的安全解决方案' }}
            </p>
            <div class="flex flex-wrap gap-4">
              <router-link :to="settings.hero_btn1_link || '/services/security'"
                class="group inline-flex items-center px-8 py-4 t-btn rounded-xl">
                {{ settings.hero_btn1_text || '探索服务' }}
                <svg class="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
                </svg>
              </router-link>
              <router-link :to="settings.hero_btn2_link || '/contact'"
                class="inline-flex items-center px-8 py-4 border border-white/20 t-text font-semibold rounded-xl hover:bg-white/5 transition-all duration-300">
                {{ settings.hero_btn2_text || '联系我们' }}
              </router-link>
            </div>
          </div>

          <!-- Right decorative -->
          <div class="hidden lg:block animate-float">
            <div class="relative">
              <div class="w-80 h-80 mx-auto relative">
                <div class="absolute inset-0 rounded-full border t-border-primary opacity-20 animate-spin" style="animation-duration: 20s;"></div>
                <div class="absolute inset-4 rounded-full border t-border-primary opacity-20 animate-spin" style="animation-duration: 15s; animation-direction: reverse;"></div>
                <div class="absolute inset-8 rounded-full border t-border-primary opacity-30 animate-spin" style="animation-duration: 25s;"></div>
                <div class="absolute inset-0 flex items-center justify-center">
                  <div class="w-32 h-32 rounded-2xl t-glass t-glow flex items-center justify-center">
                    <svg class="w-16 h-16 t-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24" stroke-width="1.5">
                      <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/>
                    </svg>
                  </div>
                </div>
                <div v-for="i in 6" :key="'dot'+i" class="absolute w-3 h-3 rounded-full t-bg-primary opacity-50" :style="orbitDot(i)"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
        <svg class="w-6 h-6 t-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 14l-7 7m0 0l-7-7m7 7V3"/>
        </svg>
      </div>
    </section>

    <!-- Stats Section -->
    <section class="relative -mt-20 z-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div v-for="stat in stats" :key="stat.label"
            class="t-bg-card/80 backdrop-blur-md t-border border rounded-2xl p-6 text-center card-hover">
            <div class="text-3xl lg:text-4xl font-black t-gradient-text mb-2">{{ stat.value }}</div>
            <div class="t-text-secondary text-sm">{{ stat.label }}</div>
          </div>
        </div>
      </div>
    </section>

    <!-- Services Overview -->
    <section class="py-24 t-section-light cyber-grid">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Our Services</span>
          <h2 class="text-4xl lg:text-5xl font-bold mt-3 mb-4 t-text">核心业务</h2>
          <p class="t-text-muted max-w-2xl mx-auto">全方位网络安全服务体系，为您的数字化转型保驾护航</p>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <router-link v-for="svc in serviceCards" :key="svc.title" :to="svc.link"
            class="group t-card-light p-0 card-hover relative overflow-hidden">
            <div v-if="svc.image" class="h-48 bg-cover bg-center" :style="{ backgroundImage: `url(${svc.image})` }"></div>
            <div class="p-8">
              <div class="w-14 h-14 rounded-xl flex items-center justify-center mb-6 t-gradient text-white">
                <div v-html="svc.icon" class="w-7 h-7"></div>
              </div>
              <h3 class="text-xl font-bold mb-3 group-hover:t-text-primary transition-colors t-text">{{ svc.title }}</h3>
              <p class="t-text-muted text-sm leading-relaxed mb-4">{{ svc.desc }}</p>
              <span class="t-text-primary text-sm font-medium flex items-center group-hover:translate-x-1 transition-transform">
                了解更多
                <svg class="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"/>
                </svg>
              </span>
            </div>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Why Choose Us -->
    <section class="py-24 t-section-dark">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Why Choose Us</span>
          <h2 class="text-4xl lg:text-5xl font-bold t-text mt-3 mb-4">为什么选择我们</h2>
          <p class="t-text-secondary max-w-2xl mx-auto">专业、高效、值得信赖的网络安全合作伙伴</p>
        </div>
        <div class="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div v-for="adv in advantages" :key="adv.title" class="text-center group">
            <div class="w-20 h-20 mx-auto mb-6 rounded-2xl t-glass flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
              <div v-html="adv.icon" class="w-10 h-10 t-text-primary"></div>
            </div>
            <h3 class="t-text font-bold text-lg mb-3">{{ adv.title }}</h3>
            <p class="t-text-secondary text-sm leading-relaxed">{{ adv.desc }}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- Cases Section -->
    <section class="py-24 t-section-light">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Success Stories</span>
          <h2 class="text-4xl lg:text-5xl font-bold mt-3 mb-4 t-text">成功案例</h2>
          <p class="t-text-muted max-w-2xl mx-auto">我们的实力，用事实说话</p>
        </div>
        <div class="grid md:grid-cols-2 gap-8">
          <div v-for="c in cases" :key="c.id" class="t-card-light card-hover group overflow-hidden">
            <div class="h-48 t-gradient flex items-center justify-center relative overflow-hidden">
              <div class="absolute inset-0 cyber-grid opacity-20"></div>
              <div class="relative text-center t-text">
                <div class="w-16 h-16 mx-auto mb-3 rounded-xl t-glass flex items-center justify-center">
                  <svg class="w-8 h-8 t-text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"/>
                  </svg>
                </div>
                <span class="t-text-primary text-sm font-medium">{{ c.client }}</span>
              </div>
            </div>
            <div class="p-6">
              <h3 class="text-lg font-bold mb-2 group-hover:t-text-primary transition-colors t-text">{{ c.title }}</h3>
              <p class="t-text-muted text-sm leading-relaxed mb-4">{{ c.description }}</p>
              <div class="flex items-center t-text-primary text-sm font-medium">
                <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/>
                </svg>
                {{ c.result }}
              </div>
            </div>
          </div>
        </div>
        <div class="text-center mt-12">
          <router-link to="/cases" class="inline-flex items-center px-8 py-3 border-2 t-border-primary t-text-primary font-semibold rounded-xl hover:t-bg-primary hover:t-text transition-all">
            查看更多案例
            <svg class="w-5 h-5 ml-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 8l4 4m0 0l-4 4m4-4H3"/>
            </svg>
          </router-link>
        </div>
      </div>
    </section>

    <!-- Partners -->
    <section class="py-24" :style="{background: 'color-mix(in srgb, var(--color-text) 3%, var(--color-text))'}">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="text-center mb-16">
          <span class="t-text-primary font-semibold text-sm tracking-widest uppercase">Partners</span>
          <h2 class="text-4xl lg:text-5xl font-bold mt-3 mb-4 t-text">合作伙伴</h2>
          <p class="t-text-muted max-w-2xl mx-auto">携手共进，合作共赢</p>
        </div>
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
          <div v-for="p in partners" :key="p.id"
            class="t-card-light p-6 flex flex-col items-center justify-center card-hover min-h-[100px]">
            <div v-if="p.logo">
              <img :src="p.logo" :alt="p.name" class="max-h-12 object-contain">
            </div>
            <div v-else class="text-center">
              <div class="w-12 h-12 mx-auto mb-2 rounded-lg t-gradient flex items-center justify-center">
                <svg class="w-6 h-6 t-text" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                </svg>
              </div>
              <span class="text-sm font-medium t-text">{{ p.name }}</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- CTA Section -->
    <section class="py-24 relative overflow-hidden t-bg">
      <div class="absolute inset-0 t-gradient opacity-90"></div>
      <div class="absolute inset-0 cyber-grid opacity-20"></div>
      <div class="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        <h2 class="text-4xl lg:text-5xl font-bold t-text mb-6">{{ settings.home_cta_title || '准备好加强您的网络安全了吗？' }}</h2>
        <p class="text-xl t-text-secondary mb-10">{{ settings.home_cta_subtitle || '联系我们的安全专家，获取免费安全评估咨询' }}</p>
        <div class="flex flex-wrap gap-4 justify-center">
          <router-link to="/contact"
            class="inline-flex items-center px-10 py-4 t-btn text-lg">
            {{ settings.home_cta_btn_text || '立即咨询' }}
          </router-link>
          <a v-if="settings.company_phone" :href="'tel:' + settings.company_phone"
            class="inline-flex items-center px-10 py-4 border-2 border-white/30 t-text font-bold rounded-xl hover:bg-white/10 transition-all duration-300 text-lg">
            <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
            </svg>
            电话咨询
          </a>
        </div>
      </div>
    </section>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import api from '../api'

const settings = ref({})
const cases = ref([])
const partners = ref([])

const stats = computed(() => [
  { value: settings.value.stats_1_value || '100+', label: settings.value.stats_1_label || '服务客户' },
  { value: settings.value.stats_2_value || '500+', label: settings.value.stats_2_label || '成功项目' },
  { value: settings.value.stats_3_value || '99.9%', label: settings.value.stats_3_label || '客户满意度' },
  { value: settings.value.stats_4_value || '7×24', label: settings.value.stats_4_label || '运维保障' }
])

const serviceCards = computed(() => {
  return [
    { title: '网络安全服务', desc: '渗透测试、安全评估、等保测评、应急响应等全方位网络安全服务', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z"/></svg>', link: '/services/security', image: settings.value.service_card_1_image || null },
    { title: '软件开发服务', desc: '企业级网站开发、移动应用开发、安全工具开发等定制化解决方案', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M17.25 6.75L22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3l-4.5 16.5"/></svg>', link: '/services/development', image: settings.value.service_card_2_image || null },
    { title: '校企合作', desc: '专业共建、实训基地、师资培训、课程开发等产教融合服务', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4.26 10.147a60.438 60.438 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342"/></svg>', link: '/cooperation', image: settings.value.service_card_3_image || null },
    { title: '职业技能培训', desc: '竞赛培训、安全认证培训、企业安全意识培训等系统化赋能服务', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15.362 5.214A8.252 8.252 0 0112 21 8.25 8.25 0 016.038 7.048 8.287 8.287 0 009 9.6a8.983 8.983 0 013.361-6.867 8.21 8.21 0 003 2.48z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 18a3.75 3.75 0 00.495-7.467 5.99 5.99 0 00-1.925 3.546 5.974 5.974 0 01-2.133-1.001A3.75 3.75 0 0012 18z"/></svg>', link: '/training', image: settings.value.service_card_4_image || null },
    { title: '信息系统集成', desc: '网络系统集成、安全产品集成、数据迁移等一站式集成服务', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20.25 6.375c0 2.278-3.694 4.125-8.25 4.125S3.75 8.653 3.75 6.375m16.5 0c0-2.278-3.694-4.125-8.25-4.125S3.75 4.097 3.75 6.375m16.5 0v11.25c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125V6.375m16.5 0v3.75m-16.5-3.75v3.75m16.5 0v3.75C20.25 16.153 16.556 18 12 18s-8.25-1.847-8.25-4.125v-3.75m16.5 0c0 2.278-3.694 4.125-8.25 4.125s-8.25-1.847-8.25-4.125"/></svg>', link: '/services/development', image: settings.value.service_card_5_image || null },
    { title: '安全运维保障', desc: '7×24小时安全监控、漏洞管理、安全事件处置等运维保障服务', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>', link: '/services/security', image: settings.value.service_card_6_image || null }
  ]
})

const advantages = computed(() => [
  { title: settings.value.home_why_1_title || '专业团队', desc: settings.value.home_why_1_desc || '资深安全专家团队，持有CISSP、CISP等权威认证', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z"/></svg>' },
  { title: settings.value.home_why_2_title || '技术领先', desc: settings.value.home_why_2_desc || '掌握前沿安全技术，持续跟踪最新威胁态势', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z"/></svg>' },
  { title: settings.value.home_why_3_title || '快速响应', desc: settings.value.home_why_3_desc || '7×24小时安全监控，突发事件分钟级响应', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>' },
  { title: settings.value.home_why_4_title || '定制方案', desc: settings.value.home_why_4_desc || '根据客户实际需求，提供量身定制的安全解决方案', icon: '<svg fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M9.813 15.904L9 18.75l-.813-2.846a4.5 4.5 0 00-3.09-3.09L2.25 12l2.846-.813a4.5 4.5 0 003.09-3.09L9 5.25l.813 2.846a4.5 4.5 0 003.09 3.09L15.75 12l-2.846.813a4.5 4.5 0 00-3.09 3.09zM18.259 8.715L18 9.75l-.259-1.035a3.375 3.375 0 00-2.455-2.456L14.25 6l1.036-.259a3.375 3.375 0 002.455-2.456L18 2.25l.259 1.035a3.375 3.375 0 002.455 2.456L21.75 6l-1.036.259a3.375 3.375 0 00-2.455 2.456z"/></svg>' }
])

const particleStyle = (i) => ({
  left: `${Math.random() * 100}%`,
  top: `${Math.random() * 100}%`,
  animationDelay: `${Math.random() * 5}s`,
  animationDuration: `${3 + Math.random() * 4}s`
})

const orbitDot = (i) => {
  const angle = (i * 60) * Math.PI / 180
  return { left: `${150 + 140 * Math.cos(angle) - 6}px`, top: `${150 + 140 * Math.sin(angle) - 6}px` }
}

onMounted(async () => {
  try {
    const [settingsData, casesData, partnersData] = await Promise.all([
      api.get('/settings'),
      api.get('/cases'),
      api.get('/partners')
    ])
    settings.value = settingsData || {}
    cases.value = Array.isArray(casesData) ? casesData.slice(0, 4) : []
    partners.value = Array.isArray(partnersData) ? partnersData : []
  } catch (e) { console.error('Failed to load data:', e) }
})
</script>

<style scoped>
.particle {
  position: absolute;
  width: 2px;
  height: 2px;
  background: var(--color-primary);
  opacity: 0.6;
  border-radius: 50%;
  animation: float 6s ease-in-out infinite;
}
</style>
