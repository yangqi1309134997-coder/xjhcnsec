<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-white">案例管理</h1>
      <el-button type="primary" @click="openDialog()">新增案例</el-button>
    </div>

    <el-table :data="list" v-loading="loading" class="dark-table" style="width: 100%"
      :header-cell-style="{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155' }"
      :cell-style="{ background: '#0f172a', color: '#e2e8f0', borderColor: '#334155' }">
      <el-table-column prop="sort_order" label="排序" width="80" />
      <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
      <el-table-column label="分类" width="100">
        <template #default="{ row }">
          <el-tag :type="row.category === 'security' ? 'danger' : 'primary'" size="small">
            {{ row.category === 'security' ? '安全服务' : '开发服务' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="client" label="客户" width="150" show-overflow-tooltip />
      <el-table-column label="封面" width="100">
        <template #default="{ row }">
          <el-image v-if="row.image" :src="row.image" style="width: 60px; height: 40px" fit="cover" />
          <span v-else class="text-gray-500">无</span>
        </template>
      </el-table-column>
      <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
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
    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑案例' : '新增案例'" width="700px"
      class="dark-dialog" :close-on-click-modal="false">
      <el-form :model="form" :rules="rules" ref="formRef" label-width="80px">
        <el-form-item label="标题" prop="title">
          <el-input v-model="form.title" placeholder="请输入案例标题" />
        </el-form-item>
        <el-form-item label="分类" prop="category">
          <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
            <el-option label="安全服务" value="security" />
            <el-option label="开发服务" value="dev" />
          </el-select>
        </el-form-item>
        <el-form-item label="客户" prop="client">
          <el-input v-model="form.client" placeholder="请输入客户名称" />
        </el-form-item>
        <el-form-item label="封面图" prop="image">
          <el-upload class="avatar-uploader" action="/api/upload" :headers="uploadHeaders"
            :show-file-list="false" :on-success="handleUploadSuccess" accept="image/*">
            <el-image v-if="form.image" :src="form.image" fit="cover" style="width: 120px; height: 80px" />
            <el-icon v-else class="avatar-uploader-icon"><Plus /></el-icon>
          </el-upload>
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="form.description" type="textarea" :rows="2" placeholder="请输入简短描述" />
        </el-form-item>
        <el-form-item label="详情" prop="content">
          <el-input v-model="form.content" type="textarea" :rows="5" placeholder="请输入案例详情内容" />
        </el-form-item>
        <el-form-item label="成果" prop="result">
          <el-input v-model="form.result" type="textarea" :rows="2" placeholder="请输入项目成果" />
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
  title: '',
  category: 'security',
  description: '',
  content: '',
  image: '',
  client: '',
  result: '',
  sort_order: 0,
  is_active: true
})

const form = ref(defaultForm())

const rules = {
  title: [{ required: true, message: '请输入标题', trigger: 'blur' }],
  category: [{ required: true, message: '请选择分类', trigger: 'change' }]
}

const uploadHeaders = computed(() => ({
  Authorization: `Bearer ${localStorage.getItem('hcnsec_token')}`
}))

const fetchList = async () => {
  loading.value = true
  try {
    const data = await api.get('/cases/all')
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
    form.value.image = response.url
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
      await api.put(`/cases/${editId.value}`, form.value)
      ElMessage.success('更新成功')
    } else {
      await api.post('/cases', form.value)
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
    await ElMessageBox.confirm(`确定要删除"${row.title}"吗？`, '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await api.delete(`/cases/${row.id}`)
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
  border-radius: 8px;
  cursor: pointer;
  width: 120px;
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
