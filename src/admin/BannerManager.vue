<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-white">轮播图管理</h1>
      <el-button type="primary" @click="openDialog()">
        <el-icon class="mr-1"><Plus /></el-icon> 新增轮播图
      </el-button>
    </div>

    <div class="bg-dark-800 rounded-xl border border-dark-700">
      <el-table :data="tableData" style="width: 100%" class="dark-table">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="title" label="标题" min-width="150" />
        <el-table-column prop="subtitle" label="副标题" min-width="150" />
        <el-table-column label="图片" width="120">
          <template #default="{ row }">
            <el-image v-if="row.image" :src="row.image" style="width: 100px; height: 50px" fit="cover" />
            <span v-else class="text-gray-500">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="link" label="链接" min-width="150" show-overflow-tooltip />
        <el-table-column prop="sort_order" label="排序" width="80" />
        <el-table-column label="状态" width="100">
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
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑轮播图' : '新增轮播图'" width="600px" class="dark-dialog">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入标题" />
        </el-form-item>
        <el-form-item label="副标题" prop="subtitle">
          <el-input v-model="form.subtitle" placeholder="请输入副标题" />
        </el-form-item>
        <el-form-item label="图片" prop="image">
          <el-upload
            class="image-uploader"
            action="/api/upload"
            :headers="uploadHeaders"
            name="file"
            :show-file-list="false"
            :on-success="handleUploadSuccess"
            accept="image/*"
          >
            <el-image v-if="form.image" :src="form.image" style="width: 300px; height: 120px" fit="cover" />
            <el-button v-else type="primary" plain>上传图片</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="媒体类型">
          <el-radio-group v-model="form.media_type">
            <el-radio value="image">图片</el-radio>
            <el-radio value="video">视频</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item v-if="form.media_type === 'video'" label="视频链接">
          <el-input v-model="form.video_url" placeholder="/uploads/xxx.mp4 或外部视频链接" />
        </el-form-item>
        <el-form-item label="链接" prop="link">
          <el-input v-model="form.link" placeholder="请输入跳转链接" />
        </el-form-item>
        <el-form-item label="排序" prop="sort_order">
          <el-input-number v-model="form.sort_order" :min="0" :max="9999" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="form.is_active" />
        </el-form-item>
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
  title: '',
  subtitle: '',
  image: '',
  link: '',
  sort_order: 0,
  is_active: true,
  media_type: 'image',
  video_url: ''
})

const form = reactive(defaultForm())

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }]
}

const fetchData = async () => {
  try {
    const data = await api.get('/banners/all')
    tableData.value = Array.isArray(data) ? data : []
  } catch (e) {
    ElMessage.error('获取轮播图列表失败')
  }
}

const openDialog = (row = null) => {
  if (row) {
    isEdit.value = true
    editingId.value = row.id
    Object.assign(form, {
      title: row.title,
      subtitle: row.subtitle || '',
      image: row.image || '',
      link: row.link || '',
      sort_order: row.sort_order || 0,
      is_active: row.is_active !== false,
      media_type: row.media_type || 'image',
      video_url: row.video_url || ''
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
      await api.put(`/banners/${editingId.value}`, form)
      ElMessage.success('更新成功')
    } else {
      await api.post('/banners', form)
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
  ElMessageBox.confirm('确定要删除该轮播图吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await api.delete(`/banners/${row.id}`)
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
