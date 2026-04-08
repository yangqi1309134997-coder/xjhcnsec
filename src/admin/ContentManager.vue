<template>
  <div>
    <!-- Top bar -->
    <div class="flex items-center justify-between mb-6">
      <h1 class="text-2xl font-bold text-white">内容管理</h1>
      <el-button type="primary" :loading="saving" @click="handleSave">
        保存设置
      </el-button>
    </div>

    <div v-loading="loading">
      <el-collapse v-model="activeNames" class="content-collapse">
        <!-- Section 1: 基本信息 -->
        <el-collapse-item name="basic">
          <template #title>
            <div class="flex items-center text-white font-semibold">
              <el-icon class="mr-2 text-cyber-400"><OfficeBuilding /></el-icon>
              基本信息
            </div>
          </template>
          <el-form label-position="top" class="section-form">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              <el-form-item label="公司全称">
                <el-input v-model="form.company_name" placeholder="请输入公司全称" />
              </el-form-item>
              <el-form-item label="公司简称">
                <el-input v-model="form.company_short_name" placeholder="请输入公司简称" />
              </el-form-item>
              <el-form-item label="公司口号" class="md:col-span-2">
                <el-input v-model="form.company_slogan" placeholder="请输入公司口号/Slogan" />
              </el-form-item>
              <el-form-item label="公司简介" class="md:col-span-2">
                <el-input v-model="form.company_description" type="textarea" :rows="3" placeholder="请输入公司简介" />
              </el-form-item>
              <el-form-item label="成立年份">
                <el-input v-model="form.company_founded" placeholder="如：2020" />
              </el-form-item>
              <el-form-item label="ICP备案号">
                <el-input v-model="form.icp_number" placeholder="请输入ICP备案号" />
              </el-form-item>
              <el-form-item label="公司地址" class="md:col-span-2">
                <el-input v-model="form.company_address" type="textarea" :rows="2" placeholder="请输入公司地址" />
              </el-form-item>
              <el-form-item label="联系电话">
                <el-input v-model="form.company_phone" placeholder="请输入联系电话" />
              </el-form-item>
              <el-form-item label="联系邮箱">
                <el-input v-model="form.company_email" placeholder="请输入联系邮箱" />
              </el-form-item>
              <el-form-item label="微信号">
                <el-input v-model="form.company_wechat" placeholder="请输入微信号" />
              </el-form-item>
              <el-form-item label="QQ号">
                <el-input v-model="form.company_qq" placeholder="请输入QQ号" />
              </el-form-item>
            </div>
          </el-form>
        </el-collapse-item>

        <!-- Section 2: 首页Hero区 -->
        <el-collapse-item name="hero">
          <template #title>
            <div class="flex items-center text-white font-semibold">
              <el-icon class="mr-2 text-cyan-400"><Monitor /></el-icon>
              首页Hero区
            </div>
          </template>
          <el-form label-position="top" class="section-form">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              <el-form-item label="主标题">
                <el-input v-model="form.hero_title" placeholder="请输入主标题" />
              </el-form-item>
              <el-form-item label="高亮文字">
                <el-input v-model="form.hero_title_highlight" placeholder="请输入高亮文字" />
              </el-form-item>
              <el-form-item label="副标题" class="md:col-span-2">
                <el-input v-model="form.hero_subtitle" type="textarea" :rows="2" placeholder="请输入副标题" />
              </el-form-item>
              <el-form-item label="按钮1文字">
                <el-input v-model="form.hero_btn1_text" placeholder="如：了解更多" />
              </el-form-item>
              <el-form-item label="按钮1链接">
                <el-input v-model="form.hero_btn1_link" placeholder="如：/about" />
              </el-form-item>
              <el-form-item label="按钮2文字">
                <el-input v-model="form.hero_btn2_text" placeholder="如：联系我们" />
              </el-form-item>
              <el-form-item label="按钮2链接">
                <el-input v-model="form.hero_btn2_link" placeholder="如：/contact" />
              </el-form-item>
            </div>
          </el-form>
        </el-collapse-item>

        <!-- Section 3: 首页数据统计 -->
        <el-collapse-item name="stats">
          <template #title>
            <div class="flex items-center text-white font-semibold">
              <el-icon class="mr-2 text-blue-400"><DataAnalysis /></el-icon>
              首页数据统计
            </div>
          </template>
          <el-form label-position="top" class="section-form">
            <div class="grid grid-cols-1 md:grid-cols-4 gap-x-6 gap-y-4">
              <div v-for="i in 4" :key="'stat'+i" class="bg-dark-800/50 rounded-lg p-4 border border-dark-700">
                <div class="text-sm text-gray-400 mb-3">统计卡片 {{ i }}</div>
                <el-form-item :label="'数值'">
                  <el-input v-model="form['stats_' + i + '_value']" :placeholder="'如：' + (i === 1 ? '100+' : i === 2 ? '500+' : i === 3 ? '50+' : '99%')" />
                </el-form-item>
                <el-form-item :label="'标签'">
                  <el-input v-model="form['stats_' + i + '_label']" :placeholder="'如：' + (i === 1 ? '服务客户' : i === 2 ? '安全项目' : i === 3 ? '技术专家' : '客户满意度')" />
                </el-form-item>
              </div>
            </div>
          </el-form>
        </el-collapse-item>

        <!-- Section 4: 首页为什么选择我们 -->
        <el-collapse-item name="why">
          <template #title>
            <div class="flex items-center text-white font-semibold">
              <el-icon class="mr-2 text-yellow-400"><Star /></el-icon>
              首页为什么选择我们
            </div>
          </template>
          <el-form label-position="top" class="section-form">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              <el-form-item label="区块标题">
                <el-input v-model="form.home_why_title" placeholder="如：为什么选择我们" />
              </el-form-item>
              <el-form-item label="区块副标题">
                <el-input v-model="form.home_why_subtitle" placeholder="如：专业、可靠、高效" />
              </el-form-item>
            </div>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2 mt-2">
              <div v-for="i in 4" :key="'why'+i" class="bg-dark-800/50 rounded-lg p-4 border border-dark-700">
                <div class="text-sm text-gray-400 mb-3">优势项 {{ i }}</div>
                <el-form-item label="标题">
                  <el-input v-model="form['home_why_' + i + '_title']" :placeholder="'请输入标题'" />
                </el-form-item>
                <el-form-item label="描述">
                  <el-input v-model="form['home_why_' + i + '_desc']" type="textarea" :rows="2" placeholder="请输入描述" />
                </el-form-item>
              </div>
            </div>
          </el-form>
        </el-collapse-item>

        <!-- Section 5: 首页底部CTA -->
        <el-collapse-item name="cta">
          <template #title>
            <div class="flex items-center text-white font-semibold">
              <el-icon class="mr-2 text-orange-400"><Bell /></el-icon>
              首页底部CTA
            </div>
          </template>
          <el-form label-position="top" class="section-form">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              <el-form-item label="标题" class="md:col-span-2">
                <el-input v-model="form.home_cta_title" placeholder="如：准备好提升您的网络安全防护了吗？" />
              </el-form-item>
              <el-form-item label="副标题" class="md:col-span-2">
                <el-input v-model="form.home_cta_subtitle" type="textarea" :rows="2" placeholder="请输入副标题" />
              </el-form-item>
              <el-form-item label="按钮文字">
                <el-input v-model="form.home_cta_btn_text" placeholder="如：立即咨询" />
              </el-form-item>
            </div>
          </el-form>
        </el-collapse-item>

        <!-- Section 6: 关于我们 -->
        <el-collapse-item name="about">
          <template #title>
            <div class="flex items-center text-white font-semibold">
              <el-icon class="mr-2 text-green-400"><InfoFilled /></el-icon>
              关于我们
            </div>
          </template>
          <el-form label-position="top" class="section-form">
            <el-form-item label="公司介绍">
              <el-input v-model="form.about_content" type="textarea" :rows="8" placeholder="请输入关于我们的详细内容" />
            </el-form-item>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-x-6 mt-2">
              <el-form-item label="企业使命">
                <el-input v-model="form.about_mission" type="textarea" :rows="2" placeholder="请输入企业使命" />
              </el-form-item>
              <el-form-item label="企业愿景">
                <el-input v-model="form.about_vision" type="textarea" :rows="2" placeholder="请输入企业愿景" />
              </el-form-item>
              <el-form-item label="核心价值观">
                <el-input v-model="form.about_values" placeholder="请输入核心价值观" />
              </el-form-item>
            </div>
            <el-form-item label="经营范围（逗号分隔）" class="mt-2">
              <el-input v-model="form.about_business_scope" type="textarea" :rows="4" placeholder="如：网络安全服务,软件开发,技术咨询,安全培训" />
            </el-form-item>
          </el-form>
        </el-collapse-item>

        <!-- Section 7: 校企合作 -->
        <el-collapse-item name="coop">
          <template #title>
            <div class="flex items-center text-white font-semibold">
              <el-icon class="mr-2 text-purple-400"><School /></el-icon>
              校企合作
            </div>
          </template>
          <el-form label-position="top" class="section-form">
            <el-form-item label="合作介绍">
              <el-input v-model="form.cooperation_intro" type="textarea" :rows="4" placeholder="请输入校企合作介绍内容" />
            </el-form-item>
            <el-form-item label="合作项目">
              <el-input v-model="form.coop_items" type="textarea" :rows="6" placeholder="格式：标题|描述|标题|描述，每组用|分隔" />
              <div class="text-xs text-gray-500 mt-1">格式说明：标题|描述|标题|描述，每组之间用 | 分隔标题和描述</div>
            </el-form-item>
            <el-form-item label="合作流程步骤（逗号分隔）">
              <el-input v-model="form.coop_steps" placeholder="如：需求对接,方案制定,合同签署,项目实施,验收交付" />
            </el-form-item>
          </el-form>
        </el-collapse-item>

        <!-- Section 8: 培训赋能 -->
        <el-collapse-item name="training">
          <template #title>
            <div class="flex items-center text-white font-semibold">
              <el-icon class="mr-2 text-pink-400"><Reading /></el-icon>
              培训赋能
            </div>
          </template>
          <el-form label-position="top" class="section-form">
            <el-form-item label="培训介绍">
              <el-input v-model="form.training_intro" type="textarea" :rows="4" placeholder="请输入培训赋能介绍内容" />
            </el-form-item>
            <div class="grid grid-cols-1 md:grid-cols-3 gap-x-6 mt-2">
              <div v-for="i in 3" :key="'train'+i" class="bg-dark-800/50 rounded-lg p-4 border border-dark-700">
                <div class="text-sm text-gray-400 mb-3">培训优势 {{ i }}</div>
                <el-form-item label="标题">
                  <el-input v-model="form['train_adv_' + i + '_title']" placeholder="请输入标题" />
                </el-form-item>
                <el-form-item label="描述">
                  <el-input v-model="form['train_adv_' + i + '_desc']" placeholder="请输入描述" />
                </el-form-item>
              </div>
            </div>
          </el-form>
        </el-collapse-item>

        <!-- Section 9: SEO设置 -->
        <el-collapse-item name="seo">
          <template #title>
            <div class="flex items-center text-white font-semibold">
              <el-icon class="mr-2 text-teal-400"><Search /></el-icon>
              SEO设置
            </div>
          </template>
          <el-form label-position="top" class="section-form">
            <el-form-item label="关键词">
              <el-input v-model="form.seo_keywords" type="textarea" :rows="2" placeholder="多个关键词用逗号分隔，如：网络安全,新疆,等保测评" />
            </el-form-item>
            <el-form-item label="描述">
              <el-input v-model="form.seo_description" type="textarea" :rows="2" placeholder="请输入网站SEO描述" />
            </el-form-item>
          </el-form>
        </el-collapse-item>

        <!-- Section 10: 邮件通知设置 -->
        <el-collapse-item name="smtp">
          <template #title>
            <div class="flex items-center text-white font-semibold">
              <el-icon class="mr-2 text-cyan-400"><Promotion /></el-icon>
              邮件通知
              <el-switch v-model="smtpEnabled" active-value="1" inactive-value="0" class="ml-4" @click.stop size="small" />
            </div>
          </template>
          <el-form v-if="smtpEnabled === '1'" label-position="top" class="section-form">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-x-6">
              <el-form-item label="SMTP服务器">
                <el-input v-model="form.smtp_host" placeholder="如 smtp.qq.com" />
              </el-form-item>
              <el-form-item label="SMTP端口">
                <el-input v-model="form.smtp_port" placeholder="如 465" />
              </el-form-item>
              <el-form-item label="发件账号">
                <el-input v-model="form.smtp_user" placeholder="发件邮箱账号" />
              </el-form-item>
              <el-form-item label="授权码">
                <el-input v-model="form.smtp_pass" type="password" show-password placeholder="SMTP授权码" />
              </el-form-item>
              <el-form-item label="发件人地址">
                <el-input v-model="form.smtp_from" placeholder="发件人邮箱地址" />
              </el-form-item>
              <el-form-item label="收件人地址">
                <el-input v-model="form.smtp_to" placeholder="多个用逗号分隔" />
              </el-form-item>
            </div>
          </el-form>
          <div v-else class="text-gray-500 text-sm py-2">开启后将自动发送邮件通知到指定邮箱（有新留言时）</div>
        </el-collapse-item>
      </el-collapse>
    </div>

    <!-- Bottom save button -->
    <div class="mt-6 flex justify-end">
      <el-button type="primary" size="large" :loading="saving" @click="handleSave">
        保存设置
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import {
  OfficeBuilding, Monitor, DataAnalysis, Star, Bell,
  InfoFilled, School, Reading, Search, Promotion
} from '@element-plus/icons-vue'
import api from '../api'

const loading = ref(false)
const saving = ref(false)
const activeNames = ref(['basic', 'hero', 'stats', 'why', 'cta', 'about', 'coop', 'training', 'seo', 'smtp'])

const defaultForm = () => ({
  // Section 1: 基本信息
  company_name: '',
  company_short_name: '',
  company_slogan: '',
  company_description: '',
  company_founded: '',
  company_address: '',
  company_phone: '',
  company_email: '',
  company_wechat: '',
  company_qq: '',
  icp_number: '',
  // Section 2: 首页Hero区
  hero_title: '',
  hero_title_highlight: '',
  hero_subtitle: '',
  hero_btn1_text: '',
  hero_btn1_link: '',
  hero_btn2_text: '',
  hero_btn2_link: '',
  // Section 3: 首页数据统计
  stats_1_value: '',
  stats_1_label: '',
  stats_2_value: '',
  stats_2_label: '',
  stats_3_value: '',
  stats_3_label: '',
  stats_4_value: '',
  stats_4_label: '',
  // Section 4: 首页为什么选择我们
  home_why_title: '',
  home_why_subtitle: '',
  home_why_1_title: '',
  home_why_1_desc: '',
  home_why_2_title: '',
  home_why_2_desc: '',
  home_why_3_title: '',
  home_why_3_desc: '',
  home_why_4_title: '',
  home_why_4_desc: '',
  // Section 5: 首页底部CTA
  home_cta_title: '',
  home_cta_subtitle: '',
  home_cta_btn_text: '',
  // Section 6: 关于我们
  about_content: '',
  about_mission: '',
  about_vision: '',
  about_values: '',
  about_business_scope: '',
  // Section 7: 校企合作
  cooperation_intro: '',
  coop_items: '',
  coop_steps: '',
  // Section 8: 培训赋能
  training_intro: '',
  train_adv_1_title: '',
  train_adv_1_desc: '',
  train_adv_2_title: '',
  train_adv_2_desc: '',
  train_adv_3_title: '',
  train_adv_3_desc: '',
  // Section 9: SEO设置
  seo_keywords: '',
  seo_description: '',
  // Section 10: 邮件通知
  smtp_host: '',
  smtp_port: '465',
  smtp_user: '',
  smtp_pass: '',
  smtp_from: '',
  smtp_to: '',
  smtp_enabled: '0'
})

const form = ref(defaultForm())

const smtpEnabled = computed({
  get: () => form.value.smtp_enabled || '0',
  set: (v) => { form.value.smtp_enabled = v }
})

const fetchSettings = async () => {
  loading.value = true
  try {
    const data = await api.get('/settings')
    if (data && typeof data === 'object') {
      Object.keys(form.value).forEach(key => {
        if (data[key] !== undefined) {
          form.value[key] = data[key]
        }
      })
    }
  } catch (e) {
    ElMessage.error('获取设置失败')
  } finally {
    loading.value = false
  }
}

const handleSave = async () => {
  saving.value = true
  try {
    await api.put('/settings', form.value)
    ElMessage.success('设置保存成功')
  } catch (e) {
    ElMessage.error(e.message || '保存失败')
  } finally {
    saving.value = false
  }
}

onMounted(fetchSettings)
</script>

<style scoped>
:deep(.el-input__wrapper) {
  background-color: #1e293b !important;
}
:deep(.el-input__inner) {
  color: #fff !important;
  border-color: #334155 !important;
}
:deep(.el-textarea__inner) {
  color: #fff !important;
  background-color: #1e293b !important;
  border-color: #334155 !important;
}
:deep(.el-collapse-item__header) {
  background-color: #1e293b !important;
  color: #fff !important;
  border-color: #334155 !important;
}
:deep(.el-collapse-item__wrap) {
  background-color: #0f172a !important;
}
:deep(.el-collapse-item__content) {
  background-color: #0f172a !important;
}
:deep(.el-form-item__label) {
  color: #94a3b8 !important;
}

.content-collapse {
  border: 1px solid #334155;
  border-radius: 12px;
  overflow: hidden;
}

.content-collapse :deep(.el-collapse-item__header) {
  padding: 16px 20px;
  font-size: 15px;
  border-bottom: 1px solid #334155;
}

.content-collapse :deep(.el-collapse-item__wrap) {
  border-bottom: 1px solid #334155;
}

.content-collapse :deep(.el-collapse-item__content) {
  padding: 20px;
}

.section-form :deep(.el-form-item) {
  margin-bottom: 16px;
}

.section-form :deep(.el-input__wrapper:hover) {
  box-shadow: 0 0 0 1px #475569 inset !important;
}

.section-form :deep(.el-input__wrapper.is-focus) {
  box-shadow: 0 0 0 1px #06b6d4 inset !important;
}

.section-form :deep(.el-textarea__inner:hover) {
  border-color: #475569 !important;
}

.section-form :deep(.el-textarea__inner:focus) {
  border-color: #06b6d4 !important;
}

.section-form :deep(.el-input__inner::placeholder),
.section-form :deep(.el-textarea__inner::placeholder) {
  color: #64748b;
}

:deep(.el-collapse) {
  --el-collapse-border-color: #334155;
  --el-collapse-header-bg-color: #1e293b;
  --el-collapse-content-bg-color: #0f172a;
}
</style>
