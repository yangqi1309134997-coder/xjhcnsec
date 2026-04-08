<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-white">用户管理</h1>
      <el-button type="primary" @click="openDialog()">
        <el-icon class="mr-1"><Plus /></el-icon> 添加用户
      </el-button>
    </div>

    <el-table :data="tableData" stripe class="w-full">
      <el-table-column prop="id" label="ID" width="80" />
      <el-table-column prop="username" label="用户名" />
      <el-table-column prop="created_at" label="创建时间">
        <template #default="{ row }">{{ formatDate(row.created_at) }}</template>
      </el-table-column>
      <el-table-column label="操作" width="280">
        <template #default="{ row }">
          <el-button size="small" @click="openDialog(row)">编辑</el-button>
          <el-button size="small" type="warning" @click="openResetPassword(row)">重置密码</el-button>
          <el-button size="small" type="danger" :disabled="row.id === currentUserId" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 添加/编辑用户对话框 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑用户' : '添加用户'" width="450px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="80px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item v-if="!isEdit" label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="至少6位" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>

    <!-- 重置密码对话框 -->
    <el-dialog v-model="resetDialogVisible" title="重置密码" width="450px">
      <el-form ref="resetFormRef" :model="resetForm" :rules="resetRules" label-width="80px">
        <el-form-item label="用户">
          <el-input :model-value="resetTargetName" disabled />
        </el-form-item>
        <el-form-item label="新密码" prop="newPassword">
          <el-input v-model="resetForm.newPassword" type="password" show-password placeholder="至少6位" />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="resetForm.confirmPassword" type="password" show-password placeholder="再次输入新密码" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="resetDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="resetting" @click="handleResetPassword">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, nextTick } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import api from '../api'

const tableData = ref([])
const dialogVisible = ref(false)
const resetDialogVisible = ref(false)
const isEdit = ref(false)
const editingId = ref(null)
const formRef = ref(null)
const resetFormRef = ref(null)
const submitting = ref(false)
const resetting = ref(false)
const resetTargetId = ref(null)
const resetTargetName = ref('')

const currentUserId = computed(() => {
  try {
    const token = localStorage.getItem('hcnsec_token')
    if (!token) return null
    const payload = JSON.parse(atob(token.split('.')[1]))
    return payload.id
  } catch { return null }
})

const form = reactive({ username: '', password: '' })
const resetForm = reactive({ newPassword: '', confirmPassword: '' })

const rules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }, { min: 6, message: '密码至少6位', trigger: 'blur' }]
}

const resetRules = {
  newPassword: [{ required: true, message: '请输入新密码', trigger: 'blur' }, { min: 6, message: '密码至少6位', trigger: 'blur' }],
  confirmPassword: [{ required: true, message: '请确认密码', trigger: 'blur' }, {
    validator: (rule, value, callback) => {
      if (value !== resetForm.newPassword) callback(new Error('两次密码不一致'))
      else callback()
    }, trigger: 'blur'
  }]
}

const formatDate = (d) => d ? new Date(d).toLocaleString('zh-CN') : ''

const fetchData = async () => {
  try {
    const data = await api.get('/users')
    tableData.value = Array.isArray(data) ? data : []
  } catch (e) { ElMessage.error('获取用户列表失败') }
}

const openDialog = (row = null) => {
  if (row) {
    isEdit.value = true
    editingId.value = row.id
    form.username = row.username
    form.password = ''
  } else {
    isEdit.value = false
    editingId.value = null
    form.username = ''
    form.password = ''
  }
  dialogVisible.value = true
  nextTick(() => formRef.value?.clearValidate())
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try { await formRef.value.validate() } catch { return }
  submitting.value = true
  try {
    if (isEdit.value) {
      await api.put(`/users/${editingId.value}`, { username: form.username })
      ElMessage.success('更新成功')
    } else {
      await api.post('/users', { username: form.username, password: form.password })
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (e) {
    ElMessage.error(e.error || (isEdit.value ? '更新失败' : '创建失败'))
  } finally { submitting.value = false }
}

const openResetPassword = (row) => {
  resetTargetId.value = row.id
  resetTargetName.value = row.username
  resetForm.newPassword = ''
  resetForm.confirmPassword = ''
  resetDialogVisible.value = true
  nextTick(() => resetFormRef.value?.clearValidate())
}

const handleResetPassword = async () => {
  if (!resetFormRef.value) return
  try { await resetFormRef.value.validate() } catch { return }
  resetting.value = true
  try {
    await api.put(`/users/${resetTargetId.value}/password`, { newPassword: resetForm.newPassword })
    ElMessage.success('密码重置成功')
    resetDialogVisible.value = false
  } catch (e) {
    ElMessage.error(e.error || '重置失败')
  } finally { resetting.value = false }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要删除用户"${row.username}"吗？`, '提示', { type: 'warning' })
    await api.delete(`/users/${row.id}`)
    ElMessage.success('删除成功')
    fetchData()
  } catch {}
}

onMounted(fetchData)
</script>
