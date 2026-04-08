import { ref, onMounted, watch } from 'vue'
import api from '../api'

const currentTheme = ref('cyberpunk')
const themeSettings = ref({})
const allThemes = ref([])
const loaded = ref(false)

export function useTheme() {
  const loadThemes = async () => {
    try {
      allThemes.value = await api.get('/themes')
    } catch (e) {
      console.error('Failed to load themes', e)
    }
  }

  const loadActiveTheme = async () => {
    try {
      const data = await api.get('/themes/active')
      if (data && data.name) {
        currentTheme.value = data.name
        themeSettings.value = data.settings || {}
        applyTheme(data.settings)
        loaded.value = true
      }
    } catch (e) {
      console.error('Failed to load active theme', e)
      applyTheme(getCyberpunkDefaults())
    }
  }

  const applyTheme = (settings) => {
    if (!settings) return
    const root = document.documentElement
    for (const [key, value] of Object.entries(settings)) {
      if (key.startsWith('--')) {
        root.style.setProperty(key, value)
      }
    }
    // Determine if light or dark theme
    const bg = settings['--color-bg'] || '#0f172a'
    const isLight = isLightColor(bg)
    document.body.classList.toggle('theme-light', isLight)
    document.body.classList.toggle('theme-dark', !isLight)
  }

  const activateTheme = async (themeId) => {
    try {
      await api.put(`/themes/activate/${themeId}`)
      await loadActiveTheme()
    } catch (e) {
      console.error('Failed to activate theme', e)
    }
  }

  const isLightColor = (hex) => {
    if (!hex || !hex.startsWith('#')) return false
    const r = parseInt(hex.slice(1, 3), 16)
    const g = parseInt(hex.slice(3, 5), 16)
    const b = parseInt(hex.slice(5, 7), 16)
    return (r * 299 + g * 587 + b * 114) / 1000 > 128
  }

  const isLightTheme = () => {
    const bg = themeSettings.value['--color-bg'] || '#0f172a'
    return isLightColor(bg)
  }

  return {
    currentTheme,
    themeSettings,
    allThemes,
    loaded,
    loadThemes,
    loadActiveTheme,
    activateTheme,
    applyTheme,
    isLightTheme
  }
}

function getCyberpunkDefaults() {
  return {
    '--color-primary': '#06b6d4',
    '--color-primary-light': '#22d3ee',
    '--color-primary-dark': '#0891b2',
    '--color-accent': '#3b82f6',
    '--color-accent-light': '#60a5fa',
    '--color-accent-dark': '#2563eb',
    '--color-bg': '#0f172a',
    '--color-bg-secondary': '#1e293b',
    '--color-bg-card': '#1e293b',
    '--color-text': '#ffffff',
    '--color-text-secondary': '#94a3b8',
    '--color-text-muted': '#64748b',
    '--color-border': '#334155',
    '--color-success': '#10b981',
    '--color-warning': '#f59e0b',
    '--color-danger': '#ef4444',
    '--gradient-primary': 'linear-gradient(135deg, #06b6d4, #3b82f6)',
    '--gradient-hero': 'linear-gradient(-45deg, #0f172a, #1e3a5f, #0c2340, #0f172a)',
    '--radius': '12px',
    '--shadow': '0 4px 6px -1px rgba(0,0,0,0.3)'
  }
}
