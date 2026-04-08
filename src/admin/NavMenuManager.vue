<template>
  <div>
    <div class="flex items-center justify-between mb-6">
      <h2 class="text-xl font-bold text-white">导航菜单管理</h2>
      <el-button type="primary" @click="openDialog(null)">添加菜单</el-button>
    </div>

    <el-table :data="topLevelMenus" border class="w-full" row-key="id">
      <el-table-column label="排序" width="80" prop="sort_order" />
      <el-table-column label="菜单名称" prop="name" min-width="120" />
      <el-table-column label="路径" prop="path" min-width="150">
        <template #default="{ row }">
          <span class="text-cyber-400">{{ row.path || '-' }}</span>
        </template>
      </el-table-column>
      <el-table-column label="新窗口打开" width="100">
        <template #default="{ row }">
          <el-tag :type="row.open_in_new ? 'success' : 'info'" size="small">{{ row.open_in_new ? '是' : '否' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="状态" width="80">
        <template #default="{ row }">
          <el-tag :type="row.is_active ? 'success' : 'danger'" size="small">{{ row.is_active ? '启用' : '禁用' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="子菜单" min-width="200">
        <template #default="{ row }">
          <div class="space-y-1">
            <div v-for="child in getChildren(row.id)" :key="child.id" class="flex items-center gap-2 text-sm">
              <span class="text-gray-300">{{ child.name }}</span>
              <span class="text-gray-500 text-xs">({{ child.path }})</span>
              <el-button type="primary" link size="small" @click="openDialog(child)">编辑</el-button>
              <el-button type="danger" link size="small" @click="handleDelete(child)">删除</el-button>
            </div>
            <el-button type="primary" link size="small" @click="openDialog(null, row.id)">+ 添加子菜单</el-button>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="160" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click="openDialog(row)">编辑</el-button>
          <el-button type="danger" link size="small" @click="handleDelete(row)">删除</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- Dialog -->
    <el-dialog v-model="dialogVisible" :title="editingId ? '编辑菜单' : '添加菜单'" width="500px">
      <el-form :model="form" label-width="100px">
        <el-form-item label="菜单名称" required>
          <el-input v-model="form.name" placeholder="请输入菜单名称" />
        </el-form-item>
        <el-form-item label="父级菜单">
          <el-select v-model="form.parent_id" placeholder="无（顶级菜单）" clearable class="w-full">
            <el-option v-for="m in topLevelMenusForSelect" :key="m.id" :label="m.name" :value="m.id" />
          </el-select>
        </el-form-item>
        <el-form-item label="路径">
          <el-input v-model="form.path" placeholder="如 /about 或外部链接" />
        </el-form-item>
        <el-form-item label="图标">
          <el-input v-model="form.icon" placeholder="图标名称（可选）" />
        </el-form-item>
        <el-form-item label="排序">
          <el-input-number v-model="form.sort_order" :min="0" :max="999" />
        </el-form-item>
        <el-form-item label="新窗口打开">
          <el-switch v-model="form.open_in_new" />
        </el-form-item>
        <el-form-item label="启用">
          <el-switch v-model="form.is_active" />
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
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import api from '../api'

const menus = ref([])
const dialogVisible = ref(false)
const editingId = ref(null)
const saving = ref(false)
const form = ref({ name: '', path: '', parent_id: null, icon: '', sort_order: 0, open_in_new: false, is_active: true })

const topLevelMenus = computed(() => menus.value.filter(m => !m.parent_id).sort((a, b) => a.sort_order - b.sort_order))
const topLevelMenusForSelect = computed(() => {
  if (!editingId.value) return topLevelMenus.value
  return topLevelMenus.value.filter(m => m.id !== editingId.value)
})
const getChildren = (parentId) => menus.value.filter(m => m.parent_id === parentId).sort((a, b) => a.sort_order - b.sort_order)

const loadData = async () => {
  try {
    menus.value = await api.get('/nav-menus/all')
  } catch (e) {
    ElMessage.error('加载菜单失败')
  }
}

const openDialog = (item, parentId = null) => {
  if (item) {
    editingId.value = item.id
    form.value = {
      name: item.name,
      path: item.path || '',
      parent_id: item.parent_id || null,
      icon: item.icon || '',
      sort_order: item.sort_order || 0,
      open_in_new: !!item.open_in_new,
      is_active: !!item.is_active
    }
  } else {
    editingId.value = null
    form.value = { name: '', path: '', parent_id: parentId, icon: '', sort_order: 0, open_in_new: false, is_active: true }
  }
  dialogVisible.value = true
}

const handleSave = async () => {
  if (!form.value.name) return ElMessage.warning('请输入菜单名称')
  saving.value = true
  try {
    if (editingId.value) {
      await api.put(`/nav-menus/${editingId.value}`, form.value)
    } else {
      await api.post('/nav-menus', form.value)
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

const handleDelete = async (item) => {
  try {
    await ElMessageBox.confirm(`确定要删除菜单"${item.name}"吗？${getChildren(item.id).length > 0 ? '子菜单也会一并删除。' : ''}`, '提示', { type: 'warning' })
    await api.delete(`/nav-menus/${item.id}`)
    ElMessage.success('删除成功')
    loadData()
  } catch {}
}

onMounted(loadData)
</script>
