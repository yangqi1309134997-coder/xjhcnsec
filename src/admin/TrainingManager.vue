<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-white">培训课程管理</h1>
      <el-button type="primary" @click="openDialog()">
        <el-icon class="mr-1"><Plus /></el-icon> 新增课程
      </el-button>
    </div>

    <div class="bg-dark-800 rounded-xl border border-dark-700">
      <el-table :data="tableData" style="width: 100%" class="dark-table">
        <el-table-column prop="id" label="ID" width="60" />
        <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
        <el-table-column label="分类" width="110">
          <template #default="{ row }">
            <el-tag :type="categoryTagType(row.category)" size="small">
              {{ categoryLabel(row.category) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="图片" width="100">
          <template #default="{ row }">
            <el-image v-if="row.image" :src="row.image" style="width: 70px; height: 45px" fit="cover" />
            <span v-else class="text-gray-500">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="duration" label="课时" width="100" />
        <el-table-column prop="target_audience" label="目标人群" min-width="120" show-overflow-tooltip />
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
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑课程' : '新增课程'" width="750px" class="dark-dialog" top="5vh">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="90px">
        <div class="grid grid-cols-2 gap-4">
          <el-form-item label="标题" prop="title">
            <el-input v-model="form.title" placeholder="请输入课程标题" />
          </el-form-item>
          <el-form-item label="分类" prop="category">
            <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
              <el-option label="竞赛培训" value="competition" />
              <el-option label="师资培训" value="teacher" />
              <el-option label="企业培训" value="enterprise" />
            </el-select>
          </el-form-item>
        </div>
        <el-form-item label="课程描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="3" placeholder="请输入课程描述" />
        </el-form-item>
        <el-form-item label="课程内容" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="6" placeholder="请输入课程详细内容" />
        </el-form-item>
        <el-form-item label="课程图片" prop="image">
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
            <el-button v-else type="primary" plain>上传课程图片</el-button>
          </el-upload>
        </el-form-item>
        <el-form-item label="视频链接" prop="video_url">
          <el-input v-model="form.video_url" placeholder="本地视频路径(/uploads/xxx.mp4) 或 哔哩哔哩嵌入链接" />
          <div class="text-xs text-gray-500 mt-1">支持本地视频文件路径或哔哩哔哩视频嵌入链接（如 //player.bilibili.com/player.html?bvid=xxx）</div>
        </el-form-item>
        <div class="grid grid-cols-2 gap-4">
          <el-form-item label="课时" prop="duration">
            <el-input v-model="form.duration" placeholder="如：48课时 / 2周" />
          </el-form-item>
          <el-form-item label="目标人群" prop="target_audience">
            <el-input v-model="form.target_audience" placeholder="如：高校学生、企业员工" />
          </el-form-item>
        </div>
        <el-form-item label="课程特性" prop="features">
          <el-input v-model="form.features" placeholder="用竖线 | 分隔多个特性，如：实战演练|CTF竞赛|证书颁发" />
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
  title: '',
  category: 'competition',
  description: '',
  content: '',
  image: '',
  video_url: '',
  duration: '',
  target_audience: '',
  features: '',
  sort_order: 0,
  is_active: true
})

const form = reactive(defaultForm())

const rules = {
  title: [{ required: true, message: '请输入课程标题', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const categoryLabel = (cat) => {
  const map = { competition: '竞赛培训', teacher: '师资培训', enterprise: '企业培训' }
  return map[cat] || cat
}

const categoryTagType = (cat) => {
  const map = { competition: 'danger', teacher: 'warning', enterprise: 'primary' }
  return map[cat] || 'info'
}

const fetchData = async () => {
  try {
    const data = await api.get('/training/all')
    tableData.value = Array.isArray(data) ? data : []
  } catch (e) {
    ElMessage.error('获取课程列表失败')
  }
}

const openDialog = (row = null) => {
  if (row) {
    isEdit.value = true
    editingId.value = row.id
    Object.assign(form, {
      title: row.title,
      category: row.category || 'competition',
      description: row.description || '',
      content: row.content || '',
      image: row.image || '',
      video_url: row.video_url || '',
      duration: row.duration || '',
      target_audience: row.target_audience || '',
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
      await api.put(`/training/${editingId.value}`, form)
      ElMessage.success('更新成功')
    } else {
      await api.post('/training', form)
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
  ElMessageBox.confirm('确定要删除该课程吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      await api.delete(`/training/${row.id}`)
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
