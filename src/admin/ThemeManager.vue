<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-white">主题管理</h2>
    </div>

    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      <div v-for="theme in themes" :key="theme.id"
        :class="['rounded-2xl overflow-hidden border-2 transition-all duration-300 cursor-pointer group', theme.is_active ? 'border-cyber-400 shadow-lg shadow-cyber-500/20' : 'border-dark-700 hover:border-dark-600']"
        @click="previewTheme(theme)">
        <!-- Theme preview -->
        <div class="h-36 relative" :style="{ background: getThemeBg(theme) }">
          <div class="absolute inset-0 flex items-center justify-center">
            <div class="text-center">
              <div class="w-12 h-12 mx-auto mb-2 rounded-xl" :style="{ background: getThemePrimary(theme) }"></div>
              <div class="w-16 h-2 rounded mx-auto mb-1" :style="{ background: getThemeAccent(theme) }"></div>
              <div class="w-10 h-1.5 rounded mx-auto opacity-30" :style="{ background: getThemeText(theme) }"></div>
            </div>
          </div>
          <div v-if="theme.is_active" class="absolute top-2 right-2">
            <el-tag type="success" size="small" effect="dark">当前使用</el-tag>
          </div>
        </div>
        <!-- Theme info -->
        <div class="bg-dark-800 p-4">
          <h3 class="text-white font-bold text-sm mb-1">{{ theme.display_name }}</h3>
          <p class="text-gray-400 text-xs mb-3">{{ theme.description }}</p>
          <div class="flex gap-2">
            <el-button v-if="!theme.is_active" type="primary" size="small" @click.stop="activateTheme(theme)">启用</el-button>
            <el-button size="small" @click.stop="editTheme(theme)">编辑</el-button>
            <el-button v-if="!theme.is_active" type="danger" size="small" plain @click.stop="handleDelete(theme)">删除</el-button>
          </div>
        </div>
      </div>
    </div>

    <!-- Edit/Create Dialog -->
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑主题' : '创建主题'" width="700px">
      <el-form :model="form" label-width="120px">
        <el-form-item label="主题名称">
          <el-input v-model="form.name" placeholder="如 my-theme (英文标识)" :disabled="!!editingId" />
        </el-form-item>
        <el-form-item label="显示名称">
          <el-input v-model="form.display_name" placeholder="如 我的主题" />
        </el-form-item>
        <el-form-item label="描述">
          <el-input v-model="form.description" type="textarea" :rows="2" />
        </el-form-item>

        <el-divider content-position="left">颜色设置</el-divider>
        <div class="grid grid-cols-2 gap-4">
          <el-form-item label="主色">
            <el-color-picker v-model="settingsForm['--color-primary']" />
          </el-form-item>
          <el-form-item label="主色-浅">
            <el-color-picker v-model="settingsForm['--color-primary-light']" />
          </el-form-item>
          <el-form-item label="主色-深">
            <el-color-picker v-model="settingsForm['--color-primary-dark']" />
          </el-form-item>
          <el-form-item label="辅色">
            <el-color-picker v-model="settingsForm['--color-accent']" />
          </el-form-item>
          <el-form-item label="辅色-浅">
            <el-color-picker v-model="settingsForm['--color-accent-light']" />
          </el-form-item>
          <el-form-item label="辅色-深">
            <el-color-picker v-model="settingsForm['--color-accent-dark']" />
          </el-form-item>
          <el-form-item label="背景色">
            <el-color-picker v-model="settingsForm['--color-bg']" />
          </el-form-item>
          <el-form-item label="次背景色">
            <el-color-picker v-model="settingsForm['--color-bg-secondary']" />
          </el-form-item>
          <el-form-item label="卡片背景色">
            <el-color-picker v-model="settingsForm['--color-bg-card']" />
          </el-form-item>
          <el-form-item label="文字颜色">
            <el-color-picker v-model="settingsForm['--color-text']" />
          </el-form-item>
          <el-form-item label="次文字色">
            <el-color-picker v-model="settingsForm['--color-text-secondary']" />
          </el-form-item>
          <el-form-item label="边框色">
            <el-color-picker v-model="settingsForm['--color-border']" />
          </el-form-item>
        </div>

        <el-divider content-position="left">渐变与效果</el-divider>
        <el-form-item label="主渐变">
          <el-input v-model="settingsForm['--gradient-primary']" placeholder="linear-gradient(135deg, #06b6d4, #3b82f6)" />
        </el-form-item>
        <el-form-item label="Hero渐变">
          <el-input v-model="settingsForm['--gradient-hero']" placeholder="linear-gradient(-45deg, ...)" />
        </el-form-item>
        <el-form-item label="圆角">
          <el-input v-model="settingsForm['--radius']" placeholder="12px" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../api'

const themes = ref([])
const dialogVisible = ref(false)
const editingId = ref(null)
const saving = ref(false)
const form = ref({ name: '', display_name: '', description: '' })
const settingsForm = ref({})

const defaultSettings = {
  '--color-primary': '#06b6d4', '--color-primary-light': '#22d3ee', '--color-primary-dark': '#0891b2',
  '--color-accent': '#3b82f6', '--color-accent-light': '#60a5fa', '--color-accent-dark': '#2563eb',
  '--color-bg': '#0f172a', '--color-bg-secondary': '#1e293b', '--color-bg-card': '#1e293b',
  '--color-text': '#ffffff', '--color-text-secondary': '#94a3b8', '--color-text-muted': '#64748b',
  '--color-border': '#334155', '--color-success': '#10b981', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
  '--gradient-primary': 'linear-gradient(135deg, #06b6d4, #3b82f6)',
  '--gradient-hero': 'linear-gradient(-45deg, #0f172a, #1e3a5f, #0c2340, #0f172a)',
  '--radius': '12px', '--shadow': '0 4px 6px -1px rgba(0,0,0,0.3)'
}

const loadData = async () => {
  try {
    themes.value = await api.get('/themes')
  } catch (e) {
    ElMessage.error('加载主题失败')
  }
}

const getThemeSetting = (theme, key) => {
  if (theme._settings) return theme._settings[key] || defaultSettings[key]
  return defaultSettings[key]
}
const getThemeBg = (theme) => getThemeSetting(theme, '--color-bg')
const getThemePrimary = (theme) => getThemeSetting(theme, '--gradient-primary')
const getThemeAccent = (theme) => getThemeSetting(theme, '--color-accent')
const getThemeText = (theme) => getThemeSetting(theme, '--color-text')

const loadThemeSettings = async (themeId) => {
  try {
    const theme = await api.get(`/themes/${themeId}`)
    return theme.settings || {}
  } catch { return {} }
}

const previewTheme = (theme) => {
  // Could show a preview modal in future
}

const activateTheme = async (theme) => {
  try {
    await ElMessageBox.confirm(`确定要切换到"${theme.display_name}"主题吗？`, '切换主题', { type: 'info' })
    await api.put(`/themes/activate/${theme.id}`)
    ElMessage.success('主题已切换')
    loadData()
  } catch {}
}

const editTheme = async (theme) => {
  editingId.value = theme.id
  form.value = { name: theme.name, display_name: theme.display_name, description: theme.description || '' }
  const settings = await loadThemeSettings(theme.id)
  settingsForm.value = { ...defaultSettings, ...settings }
  dialogVisible.value = true
}

const handleSave = async () => {
  if (!form.value.name || !form.value.display_name) return ElMessage.warning('请填写必要信息')
  saving.value = true
  try {
    const payload = { ...form.value, settings: settingsForm.value }
    if (editingId.value) {
      await api.put(`/themes/${editingId.value}`, payload)
    } else {
      await api.post('/themes', payload)
    }
    ElMessage.success('保存成功')
    dialogVisible.value = false
    loadData()
  } catch (e) {
    ElMessage.error('保存失败')
  } finally {
    saving.value = false
  }
}

const handleDelete = async (theme) => {
  try {
    await ElMessageBox.confirm(`确定要删除主题"${theme.display_name}"吗？`, '提示', { type: 'warning' })
    await api.delete(`/themes/${theme.id}`)
    ElMessage.success('删除成功')
    loadData()
  } catch {}
}

onMounted(loadData)
</script>
