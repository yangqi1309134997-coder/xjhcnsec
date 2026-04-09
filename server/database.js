import Database from 'better-sqlite3'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { mkdirSync } from 'fs'

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)

const DB_PATH = process.env.DB_PATH || join(__dirname, '..', 'data', 'hcnsec.db')
const dir = dirname(DB_PATH)
mkdirSync(dir, { recursive: true })

const db = new Database(DB_PATH)
db.pragma('journal_mode = WAL')
db.pragma('foreign_keys = ON')

// Initialize tables
db.exec(`
  -- Admin users
  CREATE TABLE IF NOT EXISTS admin_users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Site settings
  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Banners
  CREATE TABLE IF NOT EXISTS banners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    subtitle TEXT,
    image TEXT,
    link TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Services
  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    short_desc TEXT,
    description TEXT,
    icon TEXT,
    image TEXT,
    features TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- News
  CREATE TABLE IF NOT EXISTS news (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    summary TEXT,
    content TEXT,
    cover_image TEXT,
    category TEXT DEFAULT 'company',
    author TEXT,
    is_published INTEGER DEFAULT 1,
    view_count INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Partners
  CREATE TABLE IF NOT EXISTS partners (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    logo TEXT,
    description TEXT,
    link TEXT,
    category TEXT DEFAULT 'cooperation',
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Training courses
  CREATE TABLE IF NOT EXISTS training_courses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT NOT NULL,
    description TEXT,
    content TEXT,
    image TEXT,
    video_url TEXT,
    duration TEXT,
    target_audience TEXT,
    features TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Cases/Projects
  CREATE TABLE IF NOT EXISTS cases (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    category TEXT,
    description TEXT,
    content TEXT,
    image TEXT,
    client TEXT,
    result TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Team members
  CREATE TABLE IF NOT EXISTS team_members (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    title TEXT,
    description TEXT,
    avatar TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Contact messages
  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    phone TEXT,
    email TEXT,
    company TEXT,
    message TEXT,
    is_read INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Navigation menus
  CREATE TABLE IF NOT EXISTS nav_menus (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    parent_id INTEGER DEFAULT NULL,
    name TEXT NOT NULL,
    path TEXT,
    icon TEXT,
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    open_in_new INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (parent_id) REFERENCES nav_menus(id) ON DELETE CASCADE
  );

  -- Themes
  CREATE TABLE IF NOT EXISTS themes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL UNIQUE,
    display_name TEXT NOT NULL,
    description TEXT,
    preview_image TEXT,
    is_active INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  -- Theme settings (CSS variables)
  CREATE TABLE IF NOT EXISTS theme_settings (
    theme_id INTEGER NOT NULL,
    setting_key TEXT NOT NULL,
    setting_value TEXT,
    PRIMARY KEY (theme_id, setting_key),
    FOREIGN KEY (theme_id) REFERENCES themes(id) ON DELETE CASCADE
  );
`)

// Dynamic pages table
db.exec(`
  CREATE TABLE IF NOT EXISTS site_pages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    title TEXT NOT NULL,
    subtitle TEXT,
    content TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`)

// Migrate: add video_url column to training_courses if missing
try {
  db.exec('ALTER TABLE training_courses ADD COLUMN video_url TEXT')
} catch (e) { /* column already exists */ }

// Migrate: add media_type and video_url to banners if missing
try {
  db.exec('ALTER TABLE banners ADD COLUMN media_type TEXT DEFAULT "image"')
} catch (e) {}
try {
  db.exec('ALTER TABLE banners ADD COLUMN video_url TEXT')
} catch (e) {}

// Seed default admin user if not exists
import bcrypt from 'bcryptjs'
const adminExists = db.prepare('SELECT id FROM admin_users WHERE username = ?').get('admin')
if (!adminExists) {
  const hashedPassword = bcrypt.hashSync('admin123', 10)
  db.prepare('INSERT INTO admin_users (username, password) VALUES (?, ?)').run('admin', hashedPassword)
}

// Seed default site settings
const defaultSettings = {
  'company_name': '新疆幻城网安科技有限责任公司',
  'company_short_name': '幻城网安',
  'company_slogan': '守护数字世界，筑牢安全防线',
  'company_description': '新疆幻城网安科技有限责任公司是一家专注于网络安全服务的国家级高新技术企业，致力于为客户提供全方位的网络安全解决方案、软件开发服务及职业技能培训。公司拥有丰富的行业经验和专业的技术团队，在网络安全评估、渗透测试、安全运维、等保测评等领域拥有深厚的积累。',
  'company_address': '新疆乌鲁木齐经济技术开发区（头屯河区）金环路386号办公楼201B-112',
  'company_phone': '19963440385',
  'company_email': 'yangyuqi@xjhcit.cn',
  'company_wechat': 'hcnsec',
  'company_qq': '',
  'company_logo': '',
  'company_founded': '2024',
  'icp_number': '',
  // 首页Hero区
  'hero_title': '守护数字世界',
  'hero_title_highlight': '筑牢安全防线',
  'hero_subtitle': '专业的网络安全服务商，为您提供全方位的安全解决方案',
  'hero_btn1_text': '探索服务',
  'hero_btn1_link': '/services/security',
  'hero_btn2_text': '联系我们',
  'hero_btn2_link': '/contact',
  // 首页统计数字
  'stats_1_value': '100+',
  'stats_1_label': '服务客户',
  'stats_2_value': '500+',
  'stats_2_label': '成功项目',
  'stats_3_value': '99.9%',
  'stats_3_label': '客户满意度',
  'stats_4_value': '7×24',
  'stats_4_label': '运维保障',
  // 首页为什么选择我们
  'home_why_title': '为什么选择我们',
  'home_why_subtitle': '专业、高效、值得信赖的网络安全合作伙伴',
  'home_why_1_title': '专业团队',
  'home_why_1_desc': '资深安全专家团队，持有CISSP、CISP等权威认证',
  'home_why_2_title': '技术领先',
  'home_why_2_desc': '掌握前沿安全技术，持续跟踪最新威胁态势',
  'home_why_3_title': '快速响应',
  'home_why_3_desc': '7×24小时安全监控，突发事件分钟级响应',
  'home_why_4_title': '定制方案',
  'home_why_4_desc': '根据客户实际需求，提供量身定制的安全解决方案',
  // 首页CTA
  'home_cta_title': '准备好加强您的网络安全了吗？',
  'home_cta_subtitle': '联系我们的安全专家，获取免费安全评估咨询',
  'home_cta_btn_text': '立即咨询',
  // 关于我们
  'about_content': '新疆幻城网安科技有限责任公司成立于2024年，是一家集网络安全服务、软件开发、信息技术咨询、职业技能培训于一体的综合性科技企业。公司秉承"技术驱动安全，专业守护未来"的理念，为政府机构、企事业单位提供专业的网络安全解决方案。\n\n公司拥有一支由资深安全专家、高级开发工程师、认证培训讲师组成的专业团队，团队成员多持有CISSP、CISP、CISAW等行业权威认证。在网络安全领域，公司提供包括安全评估、渗透测试、安全运维、等保测评、应急响应等全流程服务；在软件开发方面，涵盖网站开发、移动应用开发、安全工具开发等多种业务类型。\n\n同时，公司积极投身产教融合事业，与多所高校建立深度校企合作关系，在专业共建、实训基地建设、师资培训、职业技能大赛辅导等方面开展广泛合作，致力于培养高素质网络安全人才。',
  'about_mission': '以技术创新驱动网络安全，以专业服务守护数字未来',
  'about_vision': '成为新疆乃至西北地区最具影响力的网络安全综合服务商',
  'about_values': '专业 · 创新 · 诚信 · 共赢',
  'about_business_scope': '互联网安全服务,信息安全设备销售,软件开发与销售,信息技术咨询服务,信息系统集成服务,数据处理与互联网数据服务,物联网技术服务,云计算装备技术服务,工业互联网数据服务,网络与信息安全软件开发,人工智能通用应用系统,智能控制系统集成,信息系统运行维护服务,网络安全培训与教育咨询,第一类/第二类增值电信业务,互联网信息服务',
  // 校企合作
  'cooperation_intro': '幻城网安积极践行产教融合理念，与多所高校建立了深度校企合作关系。我们以产业需求为导向，以实践能力培养为核心，为院校提供从专业共建、课程开发、实训基地建设到师资培训、就业指导的一站式服务方案。',
  'coop_items': '专业共建|与高校联合制定网络安全专业人才培养方案，共同开发课程体系,实训基地建设|在校内建设网络安全实训室和攻防靶场，提供完整的实践教学环境,师资培训|为合作院校教师提供网络安全前沿技术和实践教学方法培训,就业指导|提供就业推荐、实习岗位、职业规划等全方位就业指导服务,竞赛辅导|为合作院校提供CTF、职业技能大赛等竞赛的系统化培训辅导',
  'coop_steps': '需求沟通,方案制定,签约实施,持续服务',
  // 培训赋能
  'training_intro': '幻城网安职业技能大赛培训赋能中心，依托公司丰富的实战经验和专业师资力量，为参赛学员提供系统化、专业化的竞赛辅导服务。我们的培训覆盖全国职业院校技能大赛、全国大学生信息安全竞赛、CTF夺旗赛等多项赛事。',
  'train_adv_1_title': '实战师资',
  'train_adv_1_desc': '由一线安全专家和竞赛金牌教练组成师资团队',
  'train_adv_2_title': '系统课程',
  'train_adv_2_desc': '从基础到进阶的系统化课程体系，覆盖竞赛核心知识点',
  'train_adv_3_title': '实战环境',
  'train_adv_3_desc': '搭建全真模拟靶场和竞赛环境，学以致用',
  // SEO
  'seo_keywords': '网络安全,信息安全,软件开发,网站开发,校企合作,职业技能培训,新疆',
  'seo_description': '新疆幻城网安科技有限责任公司网络安全企业官网V1.0 - 专业网络安全服务商'
}

const insertSetting = db.prepare('INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)')
for (const [key, value] of Object.entries(defaultSettings)) {
  insertSetting.run(key, value)
}

// Seed default services if empty
const serviceCount = db.prepare('SELECT COUNT(*) as count FROM services').get()
if (serviceCount.count === 0) {
  const insertService = db.prepare(`
    INSERT INTO services (category, title, short_desc, description, icon, features, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)
  `)

  const services = [
    {
      category: 'security',
      title: '网络安全评估',
      short_desc: '全面的安全风险评估，发现潜在安全威胁',
      description: '基于国际标准和行业最佳实践，对信息系统进行全面的安全风险评估，包括资产识别、威胁分析、脆弱性识别和风险计算，帮助客户全面了解自身安全状况。',
      icon: 'shield-check',
      features: '资产识别与分类|威胁建模与分析|脆弱性扫描与评估|风险等级计算|安全整改建议',
      sort_order: 1
    },
    {
      category: 'security',
      title: '渗透测试服务',
      short_desc: '模拟黑客攻击，验证系统安全防御能力',
      description: '采用黑盒、白盒、灰盒等多种测试方法，模拟真实攻击场景，全面检测系统安全漏洞，为客户提供详尽的渗透测试报告和修复建议。',
      icon: 'terminal',
      features: 'Web应用渗透测试|内网渗透测试|移动应用安全测试|社会工程学测试|物理安全评估',
      sort_order: 2
    },
    {
      category: 'security',
      title: '安全运维服务',
      short_desc: '7×24小时安全监控与运维保障',
      description: '提供全天候安全监控、安全事件分析、漏洞管理、安全策略优化等运维服务，确保客户信息系统持续安全稳定运行。',
      icon: 'activity',
      features: '安全事件监控与分析|漏洞扫描与修复|安全策略管理|安全日志审计|应急响应处置',
      sort_order: 3
    },
    {
      category: 'security',
      title: '等保测评咨询',
      short_desc: '网络安全等级保护合规咨询与建设',
      description: '协助客户完成网络安全等级保护2.0的定级、备案、测评和整改工作，提供从方案设计到落地实施的全流程服务。',
      icon: 'file-check',
      features: '等保定级咨询|备案材料准备|安全建设方案|预测评与整改|正式测评配合',
      sort_order: 4
    },
    {
      category: 'security',
      title: '应急响应服务',
      short_desc: '安全事件快速响应与处置',
      description: '提供安全事件的快速响应、分析与处置服务，包括入侵检测、恶意代码分析、数据恢复、溯源追踪等，最大限度降低安全事件造成的损失。',
      icon: 'zap',
      features: '入侵检测与分析|恶意代码清除|数据恢复与取证|攻击溯源追踪|安全加固建议',
      sort_order: 5
    },
    {
      category: 'security',
      title: '安全培训服务',
      short_desc: '专业网络安全意识与技能培训',
      description: '面向企业管理人员和IT技术人员，提供网络安全意识培训、安全管理培训和安全技术培训，提升整体安全防护能力。',
      icon: 'book-open',
      features: '安全意识培训|安全管理培训|安全技术培训|钓鱼演练|培训效果评估',
      sort_order: 6
    },
    {
      category: 'dev',
      title: '网站开发',
      short_desc: '企业级网站与平台定制开发',
      description: '提供企业官网、电商平台、门户网站、政务系统等各类网站的设计与开发服务，注重用户体验和安全性能。',
      icon: 'globe',
      features: '企业官网开发|电商平台开发|门户网站建设|政务系统开发|响应式设计',
      sort_order: 1
    },
    {
      category: 'dev',
      title: '移动应用开发',
      short_desc: 'iOS/Android原生与跨平台应用开发',
      description: '提供原生Android、iOS应用及跨平台（Flutter/React Native）移动应用开发服务，打造流畅、安全的移动端体验。',
      icon: 'smartphone',
      features: 'Android应用开发|iOS应用开发|跨平台开发|小程序开发|APP安全加固',
      sort_order: 2
    },
    {
      category: 'dev',
      title: '安全工具开发',
      short_desc: '定制化网络安全工具与系统开发',
      description: '根据客户需求，开发定制化的安全扫描工具、安全管理系统、安全监控平台等，提升客户自主安全能力。',
      icon: 'code',
      features: '漏洞扫描工具|安全管理系统|监控平台开发|自动化脚本开发|安全SDK开发',
      sort_order: 3
    },
    {
      category: 'dev',
      title: '系统集成服务',
      short_desc: '信息系统规划、设计与集成',
      description: '提供信息系统规划、架构设计、系统集成、运维保障等全生命周期服务，帮助客户构建高效、安全的信息化体系。',
      icon: 'layers',
      features: '系统架构设计|网络系统集成|安全产品集成|数据迁移|系统运维',
      sort_order: 4
    }
  ]

  for (const s of services) {
    insertService.run(s.category, s.title, s.short_desc, s.description, s.icon, s.features, s.sort_order)
  }
}

// Seed default banners
const bannerCount = db.prepare('SELECT COUNT(*) as count FROM banners').get()
if (bannerCount.count === 0) {
  const insertBanner = db.prepare('INSERT INTO banners (title, subtitle, sort_order) VALUES (?, ?, ?)')
  insertBanner.run('守护数字世界，筑牢安全防线', '专业的网络安全服务商，为您的数字化转型保驾护航', 1)
  insertBanner.run('以技术驱动安全，以专业守护未来', '网络安全 | 软件开发 | 校企合作 | 技能培训', 2)
  insertBanner.run('产教融合，共育网安英才', '深度校企合作，助力网络安全人才培养与职业技能提升', 3)
}

// Seed default training courses
const trainingCount = db.prepare('SELECT COUNT(*) as count FROM training_courses').get()
if (trainingCount.count === 0) {
  const insertTraining = db.prepare(`
    INSERT INTO training_courses (title, category, description, content, duration, target_audience, features, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `)

  const courses = [
    {
      title: '全国职业院校技能大赛 - 网络安全赛项',
      category: 'competition',
      description: '针对全国职业院校技能大赛网络安全赛项的系统化培训',
      content: '本课程针对全国职业院校技能大赛网络安全赛项设计，涵盖网络基础设施配置、网络安全设备配置、渗透测试、安全加固、应急响应等竞赛核心内容。由经验丰富的竞赛指导教师和行业专家联合授课，结合历年真题和模拟环境进行实战训练。',
      duration: '60-90课时',
      target_audience: '职业院校参赛学生',
      features: '竞赛大纲全覆盖|历年真题精讲|全真模拟环境|1对1指导|赛后复盘分析',
      sort_order: 1
    },
    {
      title: 'CTF夺旗赛培训',
      category: 'competition',
      description: 'CTF竞赛全方位技能培训与实战演练',
      content: '本课程覆盖CTF竞赛中Web安全、逆向工程、密码学、Pwn、杂项等各大题型，从基础理论到实战技巧，系统培养参赛选手的综合解题能力。',
      duration: '48-72课时',
      target_audience: 'CTF参赛选手、安全爱好者',
      features: '全题型覆盖|实战靶场训练|解题思路培养|团队协作训练|赛事策略指导',
      sort_order: 2
    },
    {
      title: '网络安全师资培训',
      category: 'teacher',
      description: '面向院校教师的网络安全专业能力提升培训',
      content: '为合作院校教师提供网络安全前沿技术、教学方法、实验设计等方面的系统培训，帮助教师提升专业教学水平和实践教学能力。',
      duration: '30-40课时',
      target_audience: '院校网络安全相关专业教师',
      features: '前沿技术培训|教学方法指导|实验课程设计|认证考试辅导|教学资源共享',
      sort_order: 3
    },
    {
      title: '企业安全意识培训',
      category: 'enterprise',
      description: '面向企业员工的信息安全意识与技能培训',
      content: '针对企业不同岗位的员工，提供差异化的安全意识培训方案，帮助员工建立安全意识，掌握基本的安全防护技能，有效降低人为安全风险。',
      duration: '8-16课时',
      target_audience: '企业管理人员及全体员工',
      features: '分岗位定制|真实案例分析|钓鱼模拟演练|在线考试评估|培训报告生成',
      sort_order: 4
    }
  ]

  for (const c of courses) {
    insertTraining.run(c.title, c.category, c.description, c.content, c.duration, c.target_audience, c.features, c.sort_order)
  }
}

// Seed default partners
const partnerCount = db.prepare('SELECT COUNT(*) as count FROM partners').get()
if (partnerCount.count === 0) {
  const insertPartner = db.prepare('INSERT INTO partners (name, category, description, sort_order) VALUES (?, ?, ?, ?)')
  const partners = [
    { name: '合作院校A', category: 'university', description: '深度校企合作院校', sort_order: 1 },
    { name: '合作院校B', category: 'university', description: '专业共建合作院校', sort_order: 2 },
    { name: '合作院校C', category: 'university', description: '实训基地合作院校', sort_order: 3 },
    { name: '战略合作伙伴A', category: 'enterprise', description: '战略合作伙伴', sort_order: 4 },
    { name: '战略合作伙伴B', category: 'enterprise', description: '技术合作伙伴', sort_order: 5 },
    { name: '战略合作伙伴C', category: 'enterprise', description: '渠道合作伙伴', sort_order: 6 }
  ]
  for (const p of partners) {
    insertPartner.run(p.name, p.category, p.description, p.sort_order)
  }
}

// Seed default cases
const caseCount = db.prepare('SELECT COUNT(*) as count FROM cases').get()
if (caseCount.count === 0) {
  const insertCase = db.prepare(`
    INSERT INTO cases (title, category, description, content, client, result, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?)
  `)
  const cases = [
    {
      title: '某政府部门网络安全等保2.0测评项目',
      category: 'security',
      description: '协助完成等保三级测评，构建全方位安全防护体系',
      content: '为某政府部门信息管理系统进行等保2.0三级测评，从物理安全、网络安全、主机安全、应用安全、数据安全等多个维度进行安全评估和整改建设，顺利通过测评。',
      client: '某政府部门',
      result: '顺利通过等保三级测评，安全防护能力显著提升',
      sort_order: 1
    },
    {
      title: '某金融机构渗透测试项目',
      category: 'security',
      description: '发现并修复多个高危漏洞，保障金融业务安全运行',
      content: '对某金融机构的网上银行系统进行全面渗透测试，采用黑盒与灰盒相结合的方式，成功发现多个高危漏洞，并提供详尽的修复方案和加固建议。',
      client: '某金融机构',
      result: '发现并修复12个高危漏洞，系统安全性大幅提升',
      sort_order: 2
    },
    {
      title: '某高校网络安全实训平台建设',
      category: 'dev',
      description: '为高校建设专属网络安全实训与竞赛训练平台',
      content: '为某高校定制开发网络安全实训平台，集成漏洞靶场、CTF训练、攻防演练、在线考核等功能，支持教师端管理和学生学习跟踪。',
      client: '某高等院校',
      result: '平台上线后有效提升了教学质量和学生实践能力',
      sort_order: 3
    },
    {
      title: '某企业集团安全运营中心建设',
      category: 'security',
      description: '构建企业级安全运营中心，实现统一安全管理',
      content: '为某大型企业集团设计并建设安全运营中心（SOC），整合全网安全设备日志，实现安全事件的统一采集、关联分析、告警和处置。',
      client: '某企业集团',
      result: '实现7×24小时安全监控，事件响应时间缩短80%',
      sort_order: 4
    }
  ]
  for (const c of cases) {
    insertCase.run(c.title, c.category, c.description, c.content, c.client, c.result, c.sort_order)
  }
}

// Seed default nav menus
const menuCount = db.prepare('SELECT COUNT(*) as count FROM nav_menus').get()
if (menuCount.count === 0) {
  const insertMenu = db.prepare('INSERT INTO nav_menus (parent_id, name, path, sort_order, is_active) VALUES (?, ?, ?, ?, ?)')
  const menus = [
    { id: 1, parent_id: null, name: '首页', path: '/', sort_order: 1 },
    { id: 2, parent_id: null, name: '关于我们', path: '/about', sort_order: 2 },
    { id: 3, parent_id: null, name: '安全服务', path: '/services/security', sort_order: 3 },
    { id: 4, parent_id: null, name: '开发服务', path: '/services/development', sort_order: 4 },
    { id: 5, parent_id: null, name: '校企合作', path: '/cooperation', sort_order: 5 },
    { id: 6, parent_id: null, name: '培训赋能', path: '/training', sort_order: 6 },
    { id: 7, parent_id: null, name: '成功案例', path: '/cases', sort_order: 7 },
    { id: 8, parent_id: null, name: '新闻资讯', path: '/news', sort_order: 8 },
    { id: 9, parent_id: null, name: '联系我们', path: '/contact', sort_order: 9 }
  ]
  for (const m of menus) {
    insertMenu.run(m.parent_id, m.name, m.path, m.sort_order, 1)
  }
}

// Seed default themes
const themeCount = db.prepare('SELECT COUNT(*) as count FROM themes').get()
if (themeCount.count === 0) {
  const insertTheme = db.prepare('INSERT INTO themes (name, display_name, description, is_active, sort_order) VALUES (?, ?, ?, ?, ?)')
  const insertThemeSetting = db.prepare('INSERT INTO theme_settings (theme_id, setting_key, setting_value) VALUES (?, ?, ?)')

  const themes = [
    { name: 'cyberpunk', display_name: '赛博朋克', description: '暗色+霓虹蓝青，科技感十足', is_active: 1, sort_order: 1 },
    { name: 'starry-purple', display_name: '星空紫', description: '深紫底+星光金点缀，神秘优雅', is_active: 0, sort_order: 2 },
    { name: 'emerald', display_name: '翡翠绿', description: '暗绿底+翠绿高亮，自然清新', is_active: 0, sort_order: 3 },
    { name: 'inferno', display_name: '烈焰红', description: '深红底+橙金高亮，热情有力', is_active: 0, sort_order: 4 },
    { name: 'aurora-light', display_name: '极光白', description: '白色底+极光渐变色，明亮通透', is_active: 0, sort_order: 5 },
    { name: 'sunset', display_name: '日落橙', description: '暖色渐变+橙色调，温馨活力', is_active: 0, sort_order: 6 },
    { name: 'deep-ocean', display_name: '深海蓝', description: '深蓝底+海蓝高亮，沉稳大气', is_active: 0, sort_order: 7 },
    { name: 'dark-gold', display_name: '暗夜金', description: '纯黑底+金色奢华，高端典雅', is_active: 0, sort_order: 8 },
    { name: 'mint-fresh', display_name: '薄荷清新', description: '浅色底+薄荷绿，清爽简洁', is_active: 0, sort_order: 9 },
    { name: 'sakura', display_name: '樱花粉', description: '粉色系+柔和渐变，温柔浪漫', is_active: 0, sort_order: 10 },
    { name: 'tech-silver', display_name: '科技银', description: '银灰色+冷色调，专业理性', is_active: 0, sort_order: 11 },
    { name: 'forest', display_name: '森林', description: '深绿底+自然色调，生态环保', is_active: 0, sort_order: 12 }
  ]

  const themeSettings = {
    'cyberpunk': {
      '--color-primary': '#06b6d4', '--color-primary-light': '#22d3ee', '--color-primary-dark': '#0891b2',
      '--color-accent': '#3b82f6', '--color-accent-light': '#60a5fa', '--color-accent-dark': '#2563eb',
      '--color-bg': '#0f172a', '--color-bg-secondary': '#1e293b', '--color-bg-card': '#1e293b',
      '--color-text': '#ffffff', '--color-text-secondary': '#94a3b8', '--color-text-muted': '#64748b',
      '--color-border': '#334155', '--color-success': '#10b981', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #06b6d4, #3b82f6)',
      '--gradient-hero': 'linear-gradient(-45deg, #0f172a, #1e3a5f, #0c2340, #0f172a)',
      '--radius': '12px', '--shadow': '0 4px 6px -1px rgba(0,0,0,0.3)'
    },
    'starry-purple': {
      '--color-primary': '#a78bfa', '--color-primary-light': '#c4b5fd', '--color-primary-dark': '#7c3aed',
      '--color-accent': '#fbbf24', '--color-accent-light': '#fcd34d', '--color-accent-dark': '#d97706',
      '--color-bg': '#1a0a2e', '--color-bg-secondary': '#2d1b4e', '--color-bg-card': '#2d1b4e',
      '--color-text': '#f5f3ff', '--color-text-secondary': '#a78bfa', '--color-text-muted': '#7c3aed',
      '--color-border': '#4c1d95', '--color-success': '#34d399', '--color-warning': '#fbbf24', '--color-danger': '#f87171',
      '--gradient-primary': 'linear-gradient(135deg, #7c3aed, #a78bfa)',
      '--gradient-hero': 'linear-gradient(-45deg, #1a0a2e, #3b1f6e, #2d1b4e, #1a0a2e)',
      '--radius': '12px', '--shadow': '0 4px 6px -1px rgba(100,50,200,0.3)'
    },
    'emerald': {
      '--color-primary': '#10b981', '--color-primary-light': '#34d399', '--color-primary-dark': '#059669',
      '--color-accent': '#6ee7b7', '--color-accent-light': '#a7f3d0', '--color-accent-dark': '#059669',
      '--color-bg': '#0a1f1a', '--color-bg-secondary': '#1a3a2f', '--color-bg-card': '#1a3a2f',
      '--color-text': '#ecfdf5', '--color-text-secondary': '#6ee7b7', '--color-text-muted': '#34d399',
      '--color-border': '#065f46', '--color-success': '#10b981', '--color-warning': '#fbbf24', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #10b981, #6ee7b7)',
      '--gradient-hero': 'linear-gradient(-45deg, #0a1f1a, #1a4a3a, #0d3329, #0a1f1a)',
      '--radius': '12px', '--shadow': '0 4px 6px -1px rgba(16,185,129,0.2)'
    },
    'inferno': {
      '--color-primary': '#ef4444', '--color-primary-light': '#f87171', '--color-primary-dark': '#dc2626',
      '--color-accent': '#f59e0b', '--color-accent-light': '#fbbf24', '--color-accent-dark': '#d97706',
      '--color-bg': '#1a0a0a', '--color-bg-secondary': '#2d1515', '--color-bg-card': '#2d1515',
      '--color-text': '#fef2f2', '--color-text-secondary': '#fca5a5', '--color-text-muted': '#ef4444',
      '--color-border': '#7f1d1d', '--color-success': '#10b981', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #ef4444, #f59e0b)',
      '--gradient-hero': 'linear-gradient(-45deg, #1a0a0a, #3a1515, #2d1010, #1a0a0a)',
      '--radius': '12px', '--shadow': '0 4px 6px -1px rgba(239,68,68,0.3)'
    },
    'aurora-light': {
      '--color-primary': '#06b6d4', '--color-primary-light': '#22d3ee', '--color-primary-dark': '#0891b2',
      '--color-accent': '#8b5cf6', '--color-accent-light': '#a78bfa', '--color-accent-dark': '#7c3aed',
      '--color-bg': '#f0fdfa', '--color-bg-secondary': '#ffffff', '--color-bg-card': '#ffffff',
      '--color-text': '#0f172a', '--color-text-secondary': '#475569', '--color-text-muted': '#94a3b8',
      '--color-border': '#e2e8f0', '--color-success': '#10b981', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #06b6d4, #8b5cf6)',
      '--gradient-hero': 'linear-gradient(-45deg, #f0fdfa, #e0f2fe, #ede9fe, #f0fdfa)',
      '--radius': '16px', '--shadow': '0 4px 6px -1px rgba(0,0,0,0.07)'
    },
    'sunset': {
      '--color-primary': '#f97316', '--color-primary-light': '#fb923c', '--color-primary-dark': '#ea580c',
      '--color-accent': '#f43f5e', '--color-accent-light': '#fb7185', '--color-accent-dark': '#e11d48',
      '--color-bg': '#1c1108', '--color-bg-secondary': '#2d1f12', '--color-bg-card': '#2d1f12',
      '--color-text': '#fff7ed', '--color-text-secondary': '#fdba74', '--color-text-muted': '#fb923c',
      '--color-border': '#78350f', '--color-success': '#10b981', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #f97316, #f43f5e)',
      '--gradient-hero': 'linear-gradient(-45deg, #1c1108, #3d2213, #2d1a0e, #1c1108)',
      '--radius': '12px', '--shadow': '0 4px 6px -1px rgba(249,115,22,0.3)'
    },
    'deep-ocean': {
      '--color-primary': '#0ea5e9', '--color-primary-light': '#38bdf8', '--color-primary-dark': '#0284c7',
      '--color-accent': '#06b6d4', '--color-accent-light': '#22d3ee', '--color-accent-dark': '#0891b2',
      '--color-bg': '#0a1628', '--color-bg-secondary': '#112240', '--color-bg-card': '#112240',
      '--color-text': '#e0f2fe', '--color-text-secondary': '#7dd3fc', '--color-text-muted': '#38bdf8',
      '--color-border': '#1e3a5f', '--color-success': '#10b981', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #0ea5e9, #06b6d4)',
      '--gradient-hero': 'linear-gradient(-45deg, #0a1628, #112240, #0d2847, #0a1628)',
      '--radius': '12px', '--shadow': '0 4px 6px -1px rgba(14,165,233,0.2)'
    },
    'dark-gold': {
      '--color-primary': '#d4a017', '--color-primary-light': '#f5d060', '--color-primary-dark': '#b8860b',
      '--color-accent': '#ffd700', '--color-accent-light': '#ffe44d', '--color-accent-dark': '#daa520',
      '--color-bg': '#0a0a0a', '--color-bg-secondary': '#1a1a1a', '--color-bg-card': '#1a1a1a',
      '--color-text': '#fefce8', '--color-text-secondary': '#d4a017', '--color-text-muted': '#a08030',
      '--color-border': '#3d3d1a', '--color-success': '#10b981', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #d4a017, #ffd700)',
      '--gradient-hero': 'linear-gradient(-45deg, #0a0a0a, #1a1510, #15120a, #0a0a0a)',
      '--radius': '12px', '--shadow': '0 4px 6px -1px rgba(212,160,23,0.3)'
    },
    'mint-fresh': {
      '--color-primary': '#14b8a6', '--color-primary-light': '#2dd4bf', '--color-primary-dark': '#0d9488',
      '--color-accent': '#0ea5e9', '--color-accent-light': '#38bdf8', '--color-accent-dark': '#0284c7',
      '--color-bg': '#f0fdfa', '--color-bg-secondary': '#ffffff', '--color-bg-card': '#ffffff',
      '--color-text': '#134e4a', '--color-text-secondary': '#5eead4', '--color-text-muted': '#99f6e4',
      '--color-border': '#ccfbf1', '--color-success': '#10b981', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #14b8a6, #0ea5e9)',
      '--gradient-hero': 'linear-gradient(-45deg, #f0fdfa, #ecfdf5, #f0fdfa, #ecfdf5)',
      '--radius': '16px', '--shadow': '0 4px 6px -1px rgba(0,0,0,0.06)'
    },
    'sakura': {
      '--color-primary': '#ec4899', '--color-primary-light': '#f472b6', '--color-primary-dark': '#db2777',
      '--color-accent': '#f9a8d4', '--color-accent-light': '#fbcfe8', '--color-accent-dark': '#ec4899',
      '--color-bg': '#1a0a14', '--color-bg-secondary': '#2d1525', '--color-bg-card': '#2d1525',
      '--color-text': '#fdf2f8', '--color-text-secondary': '#f9a8d4', '--color-text-muted': '#ec4899',
      '--color-border': '#831843', '--color-success': '#10b981', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #ec4899, #f9a8d4)',
      '--gradient-hero': 'linear-gradient(-45deg, #1a0a14, #3d1530, #2d1028, #1a0a14)',
      '--radius': '16px', '--shadow': '0 4px 6px -1px rgba(236,72,153,0.3)'
    },
    'tech-silver': {
      '--color-primary': '#94a3b8', '--color-primary-light': '#cbd5e1', '--color-primary-dark': '#64748b',
      '--color-accent': '#06b6d4', '--color-accent-light': '#22d3ee', '--color-accent-dark': '#0891b2',
      '--color-bg': '#0f1117', '--color-bg-secondary': '#1a1d27', '--color-bg-card': '#1a1d27',
      '--color-text': '#f1f5f9', '--color-text-secondary': '#94a3b8', '--color-text-muted': '#64748b',
      '--color-border': '#334155', '--color-success': '#10b981', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #94a3b8, #06b6d4)',
      '--gradient-hero': 'linear-gradient(-45deg, #0f1117, #1e2433, #171b26, #0f1117)',
      '--radius': '8px', '--shadow': '0 4px 6px -1px rgba(148,163,184,0.15)'
    },
    'forest': {
      '--color-primary': '#22c55e', '--color-primary-light': '#4ade80', '--color-primary-dark': '#16a34a',
      '--color-accent': '#a3e635', '--color-accent-light': '#bef264', '--color-accent-dark': '#84cc16',
      '--color-bg': '#0a1a0f', '--color-bg-secondary': '#152e1b', '--color-bg-card': '#152e1b',
      '--color-text': '#f0fdf4', '--color-text-secondary': '#86efac', '--color-text-muted': '#4ade80',
      '--color-border': '#166534', '--color-success': '#22c55e', '--color-warning': '#f59e0b', '--color-danger': '#ef4444',
      '--gradient-primary': 'linear-gradient(135deg, #22c55e, #a3e635)',
      '--gradient-hero': 'linear-gradient(-45deg, #0a1a0f, #1a3a20, #122d18, #0a1a0f)',
      '--radius': '12px', '--shadow': '0 4px 6px -1px rgba(34,197,94,0.2)'
    }
  }

  const insertAllThemes = db.transaction(() => {
    for (const t of themes) {
      const result = insertTheme.run(t.name, t.display_name, t.description, t.is_active, t.sort_order)
      const themeId = result.lastInsertRowid
      const settings = themeSettings[t.name]
      if (settings) {
        for (const [key, value] of Object.entries(settings)) {
          insertThemeSetting.run(themeId, key, value)
        }
      }
    }
  })
  insertAllThemes()
}

export default db
