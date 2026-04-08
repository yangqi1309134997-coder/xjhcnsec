<template>
  <div class="min-h-screen bg-dark-900 flex">
    <!-- Sidebar -->
    <aside :class="['fixed lg:static inset-y-0 left-0 z-40 w-64 bg-dark-800 border-r border-dark-700 transform transition-transform lg:translate-x-0', sidebarOpen ? 'translate-x-0' : '-translate-x-full']">
      <div class="flex items-center space-x-3 p-6 border-b border-dark-700">
        <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-cyber-400 to-primary-600 flex items-center justify-center">
          <svg class="w-5 h-5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M12 2L3 7v10l9 5 9-5V7l-9-5z"/>
          </svg>
        </div>
        <div>
          <span class="text-white font-bold">幻城网安</span>
          <span class="block text-xs text-gray-400">管理后台</span>
        </div>
      </div>
      <nav class="p-4 space-y-1">
        <router-link v-for="item in menuItems" :key="item.path" :to="item.path"
          @click="sidebarOpen = false"
          :class="['flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all', isActive(item.path) ? 'bg-cyber-500/10 text-cyber-400' : 'text-gray-400 hover:text-white hover:bg-dark-700']">
          <el-icon class="mr-3 text-lg"><component :is="item.icon" /></el-icon>
          {{ item.name }}
        </router-link>
      </nav>
    </aside>

    <!-- Overlay -->
    <div v-if="sidebarOpen" @click="sidebarOpen = false" class="fixed inset-0 bg-black/50 z-30 lg:hidden"></div>

    <!-- Main content -->
    <div class="flex-1 flex flex-col min-h-screen">
      <!-- Top bar -->
      <header class="bg-dark-800 border-b border-dark-700 px-6 py-4 flex items-center justify-between sticky top-0 z-20">
        <button @click="sidebarOpen = !sidebarOpen" class="lg:hidden text-gray-400 hover:text-white">
          <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"/>
          </svg>
        </button>
        <div class="text-white font-medium">欢迎回来，{{ username }}</div>
        <div class="flex items-center space-x-4">
          <el-button size="small" @click="passwordDialogVisible = true">修改密码</el-button>
          <el-button type="danger" size="small" @click="logout">退出登录</el-button>
        </div>
      </header>

      <!-- Page content -->
      <main class="flex-1 p-6 overflow-auto">
        <router-view />
      </main>
    </div>

    <!-- 修改密码对话框 -->
    <el-dialog v-model="passwordDialogVisible" title="修改密码" width="420px">
      <el-form :model="passwordForm" label-width="90px">
        <el-form-item label="旧密码">
          <el-input v-model="passwordForm.oldPassword" type="password" show-password />
        </el-form-item>
        <el-form-item label="新密码">
          <el-input v-model="passwordForm.newPassword" type="password" show-password placeholder="至少6位" />
        </el-form-item>
        <el-form-item label="确认密码">
          <el-input v-model="passwordForm.confirmPassword" type="password" show-password placeholder="再次输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="passwordDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="changingPassword" @click="changePassword">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import api from '../api'

const route = useRoute()
const router = useRouter()
const sidebarOpen = ref(false)

const username = computed(() => {
  try {
    const token = localStorage.getItem('hcnsec_token')
    if (!token) return '管理员'
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.username || '管理员'
  } catch { return '管理员' }
})

const passwordDialogVisible = ref(false)
const changingPassword = ref(false)
const passwordForm = reactive({ oldPassword: '', newPassword: '', confirmPassword: '' })

const changePassword = async () => {
  if (!passwordForm.oldPassword || !passwordForm.newPassword || !passwordForm.confirmPassword) {
    return ElMessage.warning('请填写完整信息')
  }
  if (passwordForm.newPassword.length < 6) {
    return ElMessage.warning('新密码至少6位')
  }
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    return ElMessage.warning('两次密码输入不一致')
  }
  changingPassword.value = true
  try {
    await api.put('/auth/password', {
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword
    })
    ElMessage.success('密码修改成功，请重新登录')
    passwordDialogVisible.value = false
    passwordForm.oldPassword = ''
    passwordForm.newPassword = ''
    passwordForm.confirmPassword = ''
    setTimeout(() => {
      localStorage.removeItem('hcnsec_token')
      router.push('/admin/login')
    }, 1000)
  } catch (e) {
    ElMessage.error(e.error || '密码修改失败')
  } finally {
    changingPassword.value = false
  }
}

const menuItems = [
  { name: '仪表盘', path: '/admin', icon: 'Odometer' },
  { name: '轮播图管理', path: '/admin/banners', icon: 'PictureFilled' },
  { name: '服务管理', path: '/admin/services', icon: 'Menu' },
  { name: '新闻管理', path: '/admin/news', icon: 'Document' },
  { name: '培训课程管理', path: '/admin/training', icon: 'Reading' },
  { name: '案例管理', path: '/admin/cases', icon: 'Trophy' },
  { name: '合作伙伴管理', path: '/admin/partners', icon: 'Connection' },
  { name: '团队成员管理', path: '/admin/team', icon: 'User' },
  { name: '留言管理', path: '/admin/contacts', icon: 'ChatDotRound' },
  { name: '导航菜单', path: '/admin/nav-menus', icon: 'Fold' },
  { name: '主题管理', path: '/admin/themes', icon: 'MagicStick' },
  { name: '内容管理', path: '/admin/settings', icon: 'Setting' },
  { name: '用户管理', path: '/admin/users', icon: 'UserFilled' }
]

const isActive = (path) => {
  if (path === '/admin') return route.path === '/admin'
  return route.path.startsWith(path)
}

const logout = () => {
  localStorage.removeItem('hcnsec_token')
  router.push('/admin/login')
}
</script>
