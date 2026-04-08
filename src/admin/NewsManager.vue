<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-white">新闻管理</h1>
      <el-button type="primary" @click="openDialog()">
        <el-icon class="mr-1"><Plus /></el-icon> 新增新闻
      </el-button>
    </div>

    <div class="bg-dark-800 rounded-xl border border-dark-700">
      <el-table :data="tableData" style="width: 100%" class="dark-table">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column label="封面" width="100">
          <template #default="{ row }">
            <el-image v-if="row.cover_image" :src="row.cover_image" style="width: 70px; height: 45px" fit="cover" />
            <span v-else class="text-gray-500">无</span>
          </template>
        </el-table-column>
        <el-table-column label="分类" width="100">
          <template #default="{ row }">
            <el-tag size="small" :type="categoryTagType(row.category)">
              {{ categoryLabel(row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="author" label="作者" width="100" />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="row.is_published ? 'success' : 'warning'" size="small">
              {{ row.is_published ? '已发布' : '草稿' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" width="170">
          <template #default="{ row }">
            <span class="text-gray-400 text-sm">{{ formatDate(row.created_at) }}</span>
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
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑新闻' : '新增新闻'" width="750px" class="dark-dialog" top="5vh">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="90px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入新闻标题" />
        </el-form-item>
        <el-form-item label="摘要" prop="summary">
          <el-input v-model="form.summary" type="textarea" :rows="2" placeholder="请输入新闻摘要" />
        </el-form-item>
        <el-form-item label="内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="12" placeholder="请输入新闻正文内容" />
        </el-form-item>
        <el-form-item label="封面图片" prop="cover_image">
          <el-upload
            class="image-uploader"
            action="/api/upload"
            :headers="uploadHeaders"
            name="file"
            :show-file-list="false"
            :on-success="handleUploadSuccess"
            accept="image/*"
          >
            <el-image v-if="form.cover_image" :src="form.cover_image" style="width: 200px; height: 120px" fit="cover" />
            <el-button v-else type="primary" plain>上传封面图片</el-button>
          </el-upload>
        </el-form-item>
        <div class="grid grid-cols-2 gap-4">
          <el-form-item label="分类" prop="category">
            <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
              <el-option label="公司动态" value="company" />
              <el-option label="行业资讯" value="industry" />
              <el-option label="技术分享" value="tech" />
            </el-select>
          </el-form-item>
          <el-form-item label="作者" prop="author">
            <el-input v-model="form.author" placeholder="请输入作者" />
          </el-form-item>
        </div>
        <el-form-item label="发布到网站">
          <div class="flex items-center space-x-3">
            <el-switch v-model="form.is_published" active-text="已发布" inactive-text="草稿" />
            <span class="text-sm" :class="form.is_published ? 'text-green-400' : 'text-yellow-400'">
              {{ form.is_published ? '文章将发布到网站前台' : '文章仅保存为草稿' }}
            </span>
          </div>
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
  summary: '',
  content: '',
  cover_image: '',
  category: 'company',
  author: '',
  is_published: false
})

const form = reactive(defaultForm())

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const categoryLabel = (cat) => {
  const map = { company: '公司动态', industry: '行业资讯', tech: '技术分享' }
  return map[cat] || cat
}

const categoryTagType = (cat) => {
  const map = { company: '', industry: 'warning', tech: 'success' }
  return map[cat] || 'info'
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  return d.toLocaleString('zh-CN')
}

const fetchData = async () => {
  try {
    const data = await api.get('/news/all')
    tableData.value = Array.isArray(data) ? data : []
  } catch (e) {
    ElMessage.error('获取新闻列表失败')
  }
}

const openDialog = (row = null) => {
  if (row) {
    isEdit.value = true
    editingId.value = row.id
    Object.assign(form, {
      title: row.title,
      summary: row.summary || '',
      content: row.content || '',
      cover_image: row.cover_image || '',
      category: row.category || 'company',
      author: row.author || '',
      is_published: !!row.is_published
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
    form.cover_image = response.url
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
      await api.put(`/news/${editingId.value}`, form)
      ElMessage.success('更新成功')
    } else {
      await api.post('/news', form)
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
  ElMessageBox.confirm('确定要删除该新闻吗？删除后无法恢复。', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await api.delete(`/news/${row.id}`)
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
