<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-white">留言管理</h1>
      <div class="flex items-center space-x-3">
        <el-tag type="danger" effect="dark">{{ unreadCount }} 条未读</el-tag>
      </div>
    </div>

    <el-table :data="list" v-loading="loading" class="dark-table" style="width: 100%"
      :header-cell-style="{ background: '#1e293b', color: '#e2e8f0', borderColor: '#334155' }"
      :cell-style="{ background: '#0f172a', color: '#e2e8f0', borderColor: '#334155' }"
      :row-class-name="rowClassName">
      <el-table-column label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.is_read ? 'info' : 'danger'" size="small" effect="dark">
            {{ row.is_read ? '已读' : '未读' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="name" label="姓名" width="120" />
      <el-table-column prop="phone" label="电话" width="140" />
      <el-table-column prop="email" label="邮箱" width="180" show-overflow-tooltip />
      <el-table-column prop="company" label="公司" width="150" show-overflow-tooltip />
      <el-table-column prop="message" label="留言内容" min-width="250" show-overflow-tooltip />
      <el-table-column label="提交时间" width="170">
        <template #default="{ row }">
          <span class="text-sm text-gray-400">{{ formatDate(row.created_at) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button v-if="!row.is_read" type="success" link size="small" @click="markRead(row)">标记已读</el-button>
          <el-button type="primary" link size="small" @click="viewDetail(row)">查看</el-button>
          <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 查看详情弹窗 -->
    <el-dialog v-model="detailVisible" title="留言详情" width="600px" class="dark-dialog">
      <div class="space-y-4" v-if="currentRow">
        <div class="grid grid-cols-2 gap-4">
          <div class="bg-dark-800 rounded-lg p-4 border border-dark-700">
            <div class="text-gray-400 text-xs mb-1">姓名</div>
            <div class="text-white">{{ currentRow.name }}</div>
          </div>
          <div class="bg-dark-800 rounded-lg p-4 border border-dark-700">
            <div class="text-gray-400 text-xs mb-1">电话</div>
            <div class="text-white">{{ currentRow.phone || '未填写' }}</div>
          </div>
          <div class="bg-dark-800 rounded-lg p-4 border border-dark-700">
            <div class="text-gray-400 text-xs mb-1">邮箱</div>
            <div class="text-white">{{ currentRow.email || '未填写' }}</div>
          </div>
          <div class="bg-dark-800 rounded-lg p-4 border border-dark-700">
            <div class="text-gray-400 text-xs mb-1">公司</div>
            <div class="text-white">{{ currentRow.company || '未填写' }}</div>
          </div>
        </div>
        <div class="bg-dark-800 rounded-lg p-4 border border-dark-700">
          <div class="text-gray-400 text-xs mb-2">留言内容</div>
          <div class="text-white whitespace-pre-wrap">{{ currentRow.message }}</div>
        </div>
        <div class="bg-dark-800 rounded-lg p-4 border border-dark-700">
          <div class="text-gray-400 text-xs mb-1">提交时间</div>
          <div class="text-white">{{ formatDate(currentRow.created_at) }}</div>
        </div>
      </div>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
        <el-button v-if="currentRow && !currentRow.is_read" type="success" @click="markRead(currentRow)">标记已读</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../api'

const list = ref([])
const loading = ref(false)
const detailVisible = ref(false)
const currentRow = ref(null)

const unreadCount = computed(() => list.value.filter(item => !item.is_read).length)

const rowClassName = ({ row }) => {
  return row.is_read ? '' : 'unread-row'
}

const formatDate = (dateStr) => {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const pad = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const fetchList = async () => {
  loading.value = true
  try {
    const data = await api.get('/contact')
    list.value = data
  } catch (e) {
    ElMessage.error('获取留言列表失败')
  } finally {
    loading.value = false
  }
}

const viewDetail = (row) => {
  currentRow.value = row
  detailVisible.value = true
}

const markRead = async (row) => {
  try {
    await api.put(`/contact/${row.id}/read`)
    row.is_read = true
    ElMessage.success('已标记为已读')
  } catch (e) {
    ElMessage.error('操作失败')
  }
}

const handleDelete = async (row) => {
  try {
    await ElMessageBox.confirm('确定要删除该留言吗？', '确认删除', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await api.delete(`/contact/${row.id}`)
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
.dark-table :deep(.unread-row) td {
  background-color: #1a1a2e !important;
  font-weight: 500;
}
.dark-table :deep(.unread-row:hover > td) {
  background-color: #1e293b !important;
}
</style>
