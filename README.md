<h1 align="center">
  <br>
  <img src="public/favicon.svg" alt="Logo" width="80" height="80">
  <br>
  新疆幻城网安科技有限责任公司 - 网络安全企业官网 V1.0
</h1>

<p align="center">
  <a href="https://hcnsec.cn/" target="_blank">官方网站</a> |
  <a href="https://github.com/yangqi1309134997-coder/xjhcnsec" target="_blank">GitHub 仓库</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/版本-V1.0-blue" alt="Version">
  <img src="https://img.shields.io/badge/Vue-3.5-green" alt="Vue">
  <img src="https://img.shields.io/badge/Node.js-18+-339933" alt="Node.js">
  <img src="https://img.shields.io/badge/License-MIT-yellow" alt="License">
</p>

---

## 项目简介

新疆幻城网安科技有限责任公司网络安全企业官网 V1.0 —— 一套功能完整的企业级官网系统，包含前端展示页面和后台管理系统。

**演示网站：** [https://hcnsec.cn/](https://hcnsec.cn/)

**开源仓库：** [https://github.com/yangqi1309134997-coder/xjhcnsec](https://github.com/yangqi1309134997-coder/xjhcnsec)

**官方qq群：** 253193620（问题反馈请加）
---

## 功能特性

### 前台功能
- **首页** - Hero横幅、数据统计、核心业务展示、成功案例、合作伙伴
- **关于我们** - 公司介绍、使命愿景、价值观、业务范围
- **安全服务** - 网络安全评估、渗透测试、安全运维、等保测评、应急响应、安全培训
- **开发服务** - 网站开发、移动应用开发、安全工具开发、系统集成
- **校企合作** - 专业共建、实训基地、师资培训、竞赛辅导
- **培训赋能** - 竞赛培训、师资培训、企业安全意识培训
- **成功案例** - 项目案例展示
- **新闻资讯** - 公司动态、行业资讯、技术分享（支持分类筛选）
- **联系我们** - 联系方式、在线留言表单

### 后台管理功能
- **仪表盘** - 数据概览、快速导航
- **内容管理** - 公司信息、SEO设置、首页内容编辑
- **新闻管理** - 新闻增删改查、分类管理
- **服务管理** - 安全服务/开发服务管理
- **案例管理** - 成功案例管理
- **合作伙伴管理** - 合作伙伴信息管理
- **团队成员管理** - 团队成员展示管理
- **轮播图管理** - 首页Banner管理，支持图片和视频
- **培训课程管理** - 培训课程内容管理
- **导航菜单管理** - 支持多级菜单
- **留言管理** - 客户留言查看和管理
- **用户管理** - 管理员账号管理
- **主题管理** - 12套精美主题风格切换（赛博朋克、星空紫、翡翠绿等）

---

## 技术栈

| 技术 | 说明 |
|------|------|
| Vue 3 | 前端框架，组合式 API |
| Vue Router 4 | 路由管理 |
| Tailwind CSS 3 | 原子化 CSS 框架 |
| Element Plus | 后台 UI 组件库 |
| Vite 6 | 构建工具 |
| Express | Node.js 后端框架 |
| SQLite | 轻量级数据库（better-sqlite3）|
| JWT | 身份认证 |
| Multer | 文件上传 |
| Nodemailer | 邮件发送 |

---

## 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装步骤

```bash
# 1. 克隆项目
git clone https://github.com/yangqi1309134997-coder/xjhcnsec.git
cd xjhcnsec

# 2. 安装依赖
npm install

# 3. 配置环境变量（可选）
cp .env.example .env
# 编辑 .env 文件，配置邮件服务、端口等

# 4. 启动开发服务器（前端 + 后端同时启动）
npm run dev
```

启动后访问：
- 前台页面：http://localhost:3000
- 后台管理：http://localhost:3000/admin/login

### 默认管理员账号

```
用户名：admin
密码：admin123
```

> **重要：** 首次登录后请立即修改默认密码！

---

## 部署教程

### 方式一：Docker 部署（推荐）

```bash
# 1. 构建并启动
docker-compose up -d --build

# 2. 查看日志
docker-compose logs -f

# 3. 停止服务
docker-compose down
```

### 方式二：手动部署

```bash
# 1. 构建前端
npm run build

# 2. 启动生产服务器
npm start
```

### 方式三：Nginx 反向代理

```nginx
server {
    listen 80;
    server_name hcnsec.cn www.hcnsec.cn;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    # 上传文件大小限制
    client_max_body_size 50M;
}
```

### 环境变量说明

| 变量名 | 默认值 | 说明 |
|--------|--------|------|
| PORT | 3000 | 服务端口 |
| JWT_SECRET | hcnsec-secret-key | JWT 密钥 |
| DB_PATH | ./data/hcnsec.db | 数据库路径 |
| UPLOAD_DIR | ./uploads | 上传目录 |
| SMTP_HOST | - | 邮件服务器地址 |
| SMTP_PORT | 465 | 邮件服务器端口 |
| SMTP_USER | - | 邮箱账号 |
| SMTP_PASS | - | 邮箱密码/授权码 |
| NOTIFY_EMAIL | - | 接收通知的邮箱 |

---

## 项目结构

```
hcnsec/
├── public/              # 静态资源
│   └── favicon.svg      # 网站图标
├── server/              # 后端服务
│   ├── index.js         # Express 服务器 & API 路由
│   └── database.js      # 数据库初始化 & 种子数据
├── src/                 # 前端源码
│   ├── admin/           # 后台管理组件
│   │   ├── AdminLayout.vue
│   │   ├── Dashboard.vue
│   │   ├── Login.vue
│   │   ├── ContentManager.vue
│   │   ├── NewsManager.vue
│   │   ├── ServiceManager.vue
│   │   ├── CaseManager.vue
│   │   ├── PartnerManager.vue
│   │   ├── TeamManager.vue
│   │   ├── BannerManager.vue
│   │   ├── TrainingManager.vue
│   │   ├── NavMenuManager.vue
│   │   ├── ContactManager.vue
│   │   ├── UserManager.vue
│   │   └── ThemeManager.vue
│   ├── components/      # 公共组件
│   │   ├── Navbar.vue   # 导航栏
│   │   └── Footer.vue   # 页脚
│   ├── composables/     # 组合式函数
│   │   └── useTheme.js  # 主题切换
│   ├── views/           # 前台页面
│   │   ├── Home.vue
│   │   ├── About.vue
│   │   ├── Services.vue
│   │   ├── SecurityServices.vue
│   │   ├── DevServices.vue
│   │   ├── Cooperation.vue
│   │   ├── Training.vue
│   │   ├── Cases.vue
│   │   ├── News.vue
│   │   ├── NewsDetail.vue
│   │   ├── Contact.vue
│   │   ├── FrontLayout.vue
│   │   └── GenericPage.vue
│   ├── api/             # API 请求封装
│   ├── router/          # 路由配置
│   ├── assets/          # 样式资源
│   ├── App.vue          # 根组件
│   └── main.js          # 入口文件
├── data/                # SQLite 数据库（git忽略）
├── uploads/             # 上传文件目录（git忽略）
├── index.html           # HTML 入口
├── package.json         # 项目配置
├── vite.config.js       # Vite 配置
├── tailwind.config.js   # Tailwind 配置
├── postcss.config.js    # PostCSS 配置
├── Dockerfile           # Docker 构建文件
├── docker-compose.yml   # Docker Compose 配置
├── .env.example         # 环境变量示例
├── .gitignore           # Git 忽略配置
├── LICENSE              # 开源协议
└── README.md            # 项目说明文档
```

---

## 主题预览

系统内置 12 套精美主题，可在后台管理 → 主题管理中一键切换：

| 主题名称 | 风格描述 |
|----------|----------|
| 赛博朋克 | 暗色+霓虹蓝青，科技感十足 |
| 星空紫 | 深紫底+星光金点缀，神秘优雅 |
| 翡翠绿 | 暗绿底+翠绿高亮，自然清新 |
| 烈焰红 | 深红底+橙金高亮，热情有力 |
| 极光白 | 白色底+极光渐变色，明亮通透 |
| 日落橙 | 暖色渐变+橙色调，温馨活力 |
| 深海蓝 | 深蓝底+海蓝高亮，沉稳大气 |
| 暗夜金 | 纯黑底+金色奢华，高端典雅 |
| 薄荷清新 | 浅色底+薄荷绿，清爽简洁 |
| 樱花粉 | 粉色系+柔和渐变，温柔浪漫 |
| 科技银 | 银灰色+冷色调，专业理性 |
| 森林 | 深绿底+自然色调，生态环保 |

---

## 常见问题

**Q: 如何修改管理员密码？**
A: 登录后台管理 → 用户管理，选择对应用户进行密码修改。

**Q: 如何配置邮件通知？**
A: 复制 `.env.example` 为 `.env`，填入 SMTP 邮件服务配置信息。当用户提交留言时，系统会自动发送邮件通知。

**Q: 如何切换主题？**
A: 登录后台管理 → 主题管理，选择喜欢的主题点击激活即可。

**Q: 数据库在哪里？**
A: 默认使用 SQLite 数据库，存储在 `data/hcnsec.db`。该目录已添加到 `.gitignore`，不会上传到仓库。

**Q: 如何备份数据？**
A: 直接复制 `data/hcnsec.db` 文件和 `uploads/` 目录即可。

---

## 版权信息

```
Copyright (c) 2024-2026 新疆幻城网安科技有限责任公司
All rights reserved.

新疆幻城网安科技有限责任公司网络安全企业官网 V1.0
```

本项目版权归 **新疆幻城网安科技有限责任公司** 所有。

- 官方网站：[https://hcnsec.cn/](https://hcnsec.cn/)
- 开源仓库：[https://github.com/yangqi1309134997-coder/xjhcnsec](https://github.com/yangqi1309134997-coder/xjhcnsec)

---

## 联系我们

- **公司：** 新疆幻城网安科技有限责任公司
- **地址：** 新疆乌鲁木齐经济技术开发区（头屯河区）金环路386号办公楼201B-112
- **电话：** 19963440385
- **邮箱：** yangyuqi@xjhcit.cn
- **官网：** [https://hcnsec.cn/](https://hcnsec.cn/)

---

<p align="center">
  用心守护数字世界，筑牢网络安全防线
</p>
