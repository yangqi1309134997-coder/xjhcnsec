<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-white">团队成员管理</h1>
      <el-button type="primary" @click="openDialog()">新增成员</el-button>
    </div>

    <el-table :data="list" v-loading="loading" class="dark-table" style="width: 100%"
      :header-cell-style="{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155' }"
      :cell-style="{ background: '#0f172a', color: '#e2e8f0', borderColor: '#334155' }">
      <el-table-column prop="sort_order" label="排序" width="80" />
      <el-table-column label="头像" width="90">
        <template #default="{ row }">
          <el-avatar v-if="row.avatar" :src="row.avatar" :size="48" />
          <el-avatar v-else :size="48" class="bg-dark-600">{{ row.name?.charAt(0) }}</el-avatar>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="title" label="职位" width="150" />
      <el-table-column prop="description" label="简介" min-width="250" show-overflow-tooltip />
      <el-table-column label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.is_active ? 'success' : 'info'" size="small">{{ row.is_active ? '启用' : '禁用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="openDialog(row)">编辑</el-button>
          <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑成员' : '新增成员'" width="600px"
      class="dark-dialog" :close-on-click-modal="false">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="姓名" prop="name">
          <el-input v-model="form.name" placeholder="请输入姓名" />
        </el-form-item>
        <el-form-item label="职位" prop="title">
          <el-input v-model="form.title" placeholder="请输入职位头衔" />
        </el-form-item>
        <el-form-item label="头像" prop="avatar">
          <el-upload class="avatar-uploader" action="/api/upload" :headers="uploadHeaders"
            :show-file-list="false" :on-success="handleUploadSuccess" accept="image/*">
            <el-avatar v-if="form.avatar" :src="form.avatar" :size="80" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="简介" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请输入个人简介" />
        </el-form-item>
        <el-form-item label="排序" prop="sort_order">
          <el-input-number v-model="form.sort_order" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="状态">
          <el-switch v-model="form.is_active" active-text="启用" inactive-text="禁用" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import api from '../api'

const list = ref([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref(null)
const editId = ref(null)

const defaultForm = () => ({
  name: '',
  title: '',
  description: '',
  avatar: '',
  sort_order: 0,
  is_active: true
})

const form = ref(defaultForm())

const rules = {
  name: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  title: [{ required: true, message: '请输入职位', trigger: 'blur' }]
}

const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${localStorage.getItem('hcnsec_token')}`
}))

const fetchList = async () => {
  loading.value = true
  try {
    const data = await api.get('/team/all')
    list.value = data
  } catch (e) {
    ElMessage.error('获取列表失败')
  } finally {
    loading.value = false
  }
}

const openDialog = (row) => {
  if (row) {
    isEdit.value = true
    editId.value = row.id
    form.value = { ...row }
  } else {
    isEdit.value = false
    editId.value = null
    form.value = defaultForm()
  }
  dialogVisible.value = true
}

const handleUploadSuccess = (response) => {
  if (response && response.url) {
    form.value.avatar = response.url
  } else {
    ElMessage.error('上传失败，请重试')
  }
}

const handleSubmit = async () => {
  try {
    await formRef.value.validate()
  } catch { return }

  submitting.value = true
  try {
    if (isEdit.value) {
      await api.put(`/team/${editId.value}`, form.value)
      ElMessage.success('更新成功')
    } else {
      await api.post('/team', form.value)
      ElMessage.success('新增成功')
    }
    dialogVisible.value = false
    fetchList()
  } catch (e) {
    ElMessage.error(e.message || '操作失败')
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm(`确定要删除"${row.name}"吗？`, '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await api.delete(`/team/${row.id}`)
    ElMessage.success('删除成功')
    fetchList()
  } catch (e) {
    if (e !== 'cancel') ElMessage.error('删除失败')
  }
}

onMounted(fetchList)
</script>

<style scoped>
.dark-table :deep(.el-table__body tr:hover > td) {
  background-color: #1e293b !important;
}
.avatar-uploader :deep(.el-upload) {
  border: 1px dashed #4b5563;
  border-radius: 50%;
  cursor: pointer;
  width: 80px;
  height: 80px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #1e293b;
}
.avatar-uploader :deep(.el-upload:hover) {
  border-color: #06b6d4;
}
.avatar-uploader-icon {
  font-size: 28px;
  color: #6b7280;
}
</style>
