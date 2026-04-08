<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-white">服务管理</h1>
      <el-button type="primary" @click="openDialog()">
        <el-icon class="mr-1"><Plus /></el-icon> 新增服务
      </el-button>
    </div>

    <div class="bg-dark-800 rounded-xl border border-dark-700">
      <el-table :data="tableData" style="width: 100%" class="dark-table">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column label="分类" width="100">
          <template #default="{ row }">
            <el-tag :type="row.category === 'security' ? 'danger' : 'primary'" size="small">
              {{ row.category === 'security' ? '安全服务' : '开发服务' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="title" label="标题" min-width="150" show-overflow-tooltip />
        <el-table-column prop="short_desc" label="简述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="icon" label="图标" width="100" />
        <el-table-column label="图片" width="100">
          <template #default="{ row }">
            <el-image v-if="row.image" :src="row.image" style="width: 70px; height: 45px" fit="cover" />
            <span v-else class="text-gray-500">无</span>
          </template>
        </el-table-column>
        <el-table-column label="特性" min-width="150" show-overflow-tooltip>
          <template #default="{ row }">
            <span class="text-gray-400 text-sm">{{ row.features }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="sort_order" label="排序" width="80" />
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.is_active ? 'success' : 'info'" size="small">
              {{ row.is_active ? '启用' : '禁用' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="openDialog(row)">编辑</el-button>
            <el-button size="small" type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 新增/编辑弹窗 -->
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑服务' : '新增服务'" width="700px" class="dark-dialog" top="5vh">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="90px">
        <div class="grid grid-cols-2 gap-4">
          <el-form-item label="分类" prop="category">
            <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
              <el-option label="安全服务" value="security" />
              <el-option label="开发服务" value="dev" />
            </el-select>
          </el-form-item>
          <el-form-item label="图标" prop="icon">
            <el-input v-model="form.icon" placeholder="图标名称(如 Shield)" />
          </el-form-item>
        </div>
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入服务标题" />
        </el-form-item>
        <el-form-item label="简述" prop="short_desc">
          <el-input v-model="form.short_desc" placeholder="请输入简短描述" />
        </el-form-item>
        <el-form-item label="详细描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="4" placeholder="请输入详细描述" />
        </el-form-item>
        <el-form-item label="服务图片" prop="image">
          <el-upload
            class="image-uploader"
            action="/api/upload"
            :headers="uploadHeaders"
            name="file"
            :show-file-list="false"
            :on-success="handleUploadSuccess"
            accept="image/*"
          >
            <el-image v-if="form.image" :src="form.image" style="width: 200px; height: 120px" fit="cover" />
            <el-button v-else type="primary" plain>上传图片</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="服务特性" prop="features">
          <el-input v-model="form.features" placeholder="用竖线 | 分隔多个特性，如：渗透测试|漏洞扫描|安全加固" />
        </el-form-item>
        <div class="grid grid-cols-2 gap-4">
          <el-form-item label="排序" prop="sort_order">
            <el-input-number v-model="form.sort_order" :min="0" :max="9999" />
          </el-form-item>
          <el-form-item label="启用">
            <el-switch v-model="form.is_active" />
          </el-form-item>
        </div>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">确定</el-button>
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
const isEdit = ref(false)
const editingId = ref(null)
const formRef = ref(null)
const submitting = ref(false)

const uploadHeaders = computed(() => {
  const token = localStorage.getItem('hcnsec_token')
  return token ? { Authorization: `Bearer ${token}` } : {}
})

const defaultForm = () => ({
  category: 'security',
  title: '',
  short_desc: '',
  description: '',
  icon: '',
  image: '',
  features: '',
  sort_order: 0,
  is_active: true
})

const form = reactive(defaultForm())

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const fetchData = async () => {
  try {
    const data = await api.get('/services/all')
    tableData.value = Array.isArray(data) ? data : []
  } catch (e) {
    ElMessage.error('获取服务列表失败')
  }
}

const openDialog = (row = null) => {
  if (row) {
    isEdit.value = true
    editingId.value = row.id
    Object.assign(form, {
      category: row.category || 'security',
      title: row.title,
      short_desc: row.short_desc || '',
      description: row.description || '',
      icon: row.icon || '',
      image: row.image || '',
      features: row.features || '',
      sort_order: row.sort_order || 0,
      is_active: row.is_active !== false
    })
  } else {
    isEdit.value = false
    editingId.value = null
    Object.assign(form, defaultForm())
  }
  dialogVisible.value = true
  nextTick(() => formRef.value?.clearValidate())
}

const handleUploadSuccess = (response) => {
  if (response && response.url) {
    form.image = response.url
  } else {
    ElMessage.error('上传失败，请重试')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  try { await formRef.value.validate() } catch { return }
  submitting.value = true
  try {
    if (isEdit.value) {
      await api.put(`/services/${editingId.value}`, form)
      ElMessage.success('更新成功')
    } else {
      await api.post('/services', form)
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (e) {
    ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    submitting.value = false
  }
}

const handleDelete = (row) => {
  ElMessageBox.confirm('确定要删除该服务吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await api.delete(`/services/${row.id}`)
      ElMessage.success('删除成功')
      fetchData()
    } catch (e) {
      ElMessage.error('删除失败')
    }
  }).catch(() => {})
}

onMounted(fetchData)
</script>

<style scoped>
:deep(.dark-table) {
  --el-table-bg-color: transparent;
  --el-table-tr-bg-color: transparent;
  --el-table-header-bg-color: rgba(255, 255, 255, 0.03);
  --el-table-row-hover-bg-color: rgba(255, 255, 255, 0.05);
  --el-table-text-color: #e5e7eb;
  --el-table-header-text-color: #9ca3af;
  --el-table-border-color: #374151;
}
:deep(.dark-dialog .el-dialog) {
  background: #1f2937;
  border: 1px solid #374151;
}
:deep(.dark-dialog .el-dialog__title) {
  color: #fff;
}
:deep(.dark-dialog .el-dialog__body) {
  color: #e5e7eb;
}
:deep(.dark-dialog .el-form-item__label) {
  color: #d1d5db;
}
</style>
