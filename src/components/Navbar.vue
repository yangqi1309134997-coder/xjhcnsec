<template>
  <nav :class="['fixed top-0 left-0 right-0 z-50 transition-all duration-300', scrolled ? 't-bg shadow-lg py-3' : 'bg-transparent py-5']" :style="scrolled ? {boxShadow: '0 4px 30px rgba(0,0,0,0.3)'} : {}">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex items-center justify-between">
        <!-- Logo -->
        <router-link to="/" class="flex items-center space-x-3 group">
          <img v-if="settings.nav_logo" :src="settings.nav_logo" :alt="settings.company_short_name" class="h-10 object-contain">
          <div v-else class="w-10 h-10 rounded-xl t-gradient flex items-center justify-center t-glow">
            <svg class="w-6 h-6 t-text" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z"/>
              <path d="M12 22V12"/><path d="M3 7l9 5 9-5"/>
            </svg>
          </div>
          <div>
            <span class="t-text font-bold text-lg tracking-wide">{{ settings.company_short_name || '幻城网安' }}</span>
            <span class="hidden sm:block t-text-primary text-xs">HCNSEC</span>
          </div>
        </router-link>

        <!-- Desktop Navigation -->
        <div class="hidden lg:flex items-center space-x-1">
          <template v-for="item in topLevelMenus" :key="item.id">
            <div v-if="getChildren(item.id).length > 0" class="relative group"
              @mouseenter="openDropdown = item.id" @mouseleave="openDropdown = null">
              <button :class="['px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 flex items-center gap-1', isActive(item.path) ? 't-text-primary' : 't-text-secondary hover:t-text']">
                {{ item.name }}
                <svg class="w-3 h-3 transition-transform" :class="openDropdown === item.id ? 'rotate-180' : ''" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                </svg>
              </button>
              <transition name="dropdown">
                <div v-show="openDropdown === item.id"
                  class="absolute top-full left-0 mt-1 w-48 t-glass rounded-xl overflow-hidden py-1">
                  <router-link v-for="child in getChildren(item.id)" :key="child.id"
                    :to="child.path"
                    :target="child.open_in_new ? '_blank' : undefined"
                    :class="['block px-4 py-2.5 text-sm transition-colors', isActive(child.path) ? 't-text-primary' : 't-text-secondary hover:t-text hover:bg-white/5']">
                    {{ child.name }}
                  </router-link>
                </div>
              </transition>
            </div>
            <router-link v-else
              :to="item.path"
              :target="item.open_in_new ? '_blank' : undefined"
              :class="['px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200', isActive(item.path) ? 't-text-primary' : 't-text-secondary hover:t-text']">
              {{ item.name }}
            </router-link>
          </template>
        </div>

        <!-- Mobile menu button -->
        <button @click="mobileMenuOpen = !mobileMenuOpen" class="lg:hidden t-text p-2 rounded-lg hover:bg-white/10">
          <svg v-if="!mobileMenuOpen" class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
          </svg>
          <svg v-else class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
          </svg>
        </button>
      </div>

      <!-- Mobile Navigation -->
      <transition name="page">
        <div v-if="mobileMenuOpen" class="lg:hidden mt-4 pb-4 border-t" :style="{borderColor: 'color-mix(in srgb, var(--color-text) 10%, transparent)'}">
          <div class="pt-4 space-y-1">
            <template v-for="item in topLevelMenus" :key="item.id">
              <router-link :to="item.path" @click="mobileMenuOpen = false"
                :class="['block px-4 py-3 rounded-lg text-sm font-medium transition-all', isActive(item.path) ? 't-text-primary' : 't-text-secondary hover:t-text']">
                {{ item.name }}
              </router-link>
              <div v-for="child in getChildren(item.id)" :key="child.id" class="pl-6">
                <router-link :to="child.path" @click="mobileMenuOpen = false"
                  :class="['block px-4 py-2 rounded-lg text-sm transition-all', isActive(child.path) ? 't-text-primary' : 't-text-muted hover:t-text']">
                  {{ child.name }}
                </router-link>
              </div>
            </template>
          </div>
        </div>
      </transition>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRoute } from 'vue-router'
import api from '../api'

const route = useRoute()
const scrolled = ref(false)
const mobileMenuOpen = ref(false)
const openDropdown = ref(null)
const menus = ref([])
const settings = ref({})

const topLevelMenus = computed(() => menus.value.filter(m => !m.parent_id))
const getChildren = (parentId) => menus.value.filter(m => m.parent_id === parentId)

const isActive = (path) => {
  if (!path) return false
  if (path === '/') return route.path === '/'
  return route.path.startsWith(path)
}

const handleScroll = () => { scrolled.value = window.scrollY > 20 }

onMounted(async () => {
  window.addEventListener('scroll', handleScroll)
  try {
    const [menuData, settingsData] = await Promise.all([
      api.get('/nav-menus'),
      api.get('/settings')
    ])
    menus.value = Array.isArray(menuData) ? menuData : []
    settings.value = settingsData || {}
  } catch (e) { console.error('Failed to load nav data', e) }
})

onUnmounted(() => window.removeEventListener('scroll', handleScroll))
</script>

<style scoped>
.dropdown-enter-active, .dropdown-leave-active { transition: all 0.2s ease; }
.dropdown-enter-from, .dropdown-leave-to { opacity: 0; transform: translateY(-8px); }
</style>
