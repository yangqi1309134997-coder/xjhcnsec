import express from 'express'
import cors from 'cors'
import jwt from 'jsonwebtoken'
import bcrypt from 'bcryptjs'
import multer from 'multer'
import nodemailer from 'nodemailer'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'
import { mkdirSync, existsSync } from 'fs'
import dotenv from 'dotenv'
import db from './database.js'

dotenv.config()

const __filename = fileURLToPath(import.meta.url)
const __dirname = dirname(__filename)
const app = express()
const PORT = process.env.PORT || 3001
const JWT_SECRET = process.env.JWT_SECRET || 'hcnsec_secret_key_2024'

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'DENY')
  res.setHeader('X-XSS-Protection', '1; mode=block')
  res.removeHeader('X-Powered-By')
  next()
})

// Static files
const uploadDir = join(__dirname, '..', 'uploads')
if (!existsSync(uploadDir)) mkdirSync(uploadDir, { recursive: true })
app.use('/uploads', express.static(uploadDir))

// Serve frontend in production
const distDir = join(__dirname, '..', 'dist')
if (existsSync(distDir)) {
  app.use(express.static(distDir))
}

// Multer config
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = file.originalname.split('.').pop()
    cb(null, `${Date.now()}-${Math.random().toString(36).substr(2, 9)}.${ext}`)
  }
})
const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
    const ext = '.' + file.originalname.split('.').pop().toLowerCase()
    cb(null, allowed.includes(ext))
  }
})

// Middleware to sanitize request body - convert booleans to integers for SQLite
app.use((req, res, next) => {
  if (req.body && typeof req.body === 'object') {
    const sanitize = (obj) => {
      for (const key of Object.keys(obj)) {
        if (typeof obj[key] === 'boolean') {
          obj[key] = obj[key] ? 1 : 0
        } else if (typeof obj[key] === 'object' && obj[key] !== null && !Array.isArray(obj[key]) && !Buffer.isBuffer(obj[key])) {
          sanitize(obj[key])
        }
      }
    }
    sanitize(req.body)
  }
  next()
})

// Validation helper
const validateRequired = (fields) => (req, res, next) => {
  const missing = fields.filter(f => !req.body[f] && req.body[f] !== 0)
  if (missing.length > 0) {
    return res.status(400).json({ error: `缺少必填字段: ${missing.join(', ')}` })
  }
  next()
}

// Global error handler - prevent SQL errors from leaking to users
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(err => {
    console.error(`[ERROR] ${req.method} ${req.path}:`, err.message)
    res.status(500).json({ error: '服务器内部错误，请稍后重试' })
  })
}

// Auth middleware
const authMiddleware = (req, res, next) => {
  const token = req.headers.authorization?.replace('Bearer ', '')
  if (!token) return res.status(401).json({ error: '未登录' })
  try {
    req.user = jwt.verify(token, JWT_SECRET)
    next()
  } catch {
    res.status(401).json({ error: '登录已过期' })
  }
}

// ============ Auth API ============
app.post('/api/auth/login', (req, res) => {
  const { username, password } = req.body
  const user = db.prepare('SELECT * FROM admin_users WHERE username = ?').get(username)
  if (!user || !bcrypt.compareSync(password, user.password)) {
    return res.status(401).json({ error: '用户名或密码错误' })
  }
  const token = jwt.sign({ id: user.id, username: user.username }, JWT_SECRET, { expiresIn: '7d' })
  res.json({ token, user: { id: user.id, username: user.username } })
})

app.get('/api/auth/check', authMiddleware, (req, res) => {
  const user = db.prepare('SELECT id, username FROM admin_users WHERE id = ?').get(req.user.id)
  res.json({ user })
})

app.put('/api/auth/password', authMiddleware, (req, res) => {
  const { oldPassword, newPassword } = req.body
  if (!oldPassword || !newPassword) return res.status(400).json({ error: '请填写完整信息' })
  if (newPassword.length < 6) return res.status(400).json({ error: '新密码长度至少6位' })
  const user = db.prepare('SELECT * FROM admin_users WHERE id = ?').get(req.user.id)
  if (!bcrypt.compareSync(oldPassword, user.password)) {
    return res.status(400).json({ error: '原密码错误' })
  }
  db.prepare('UPDATE admin_users SET password = ? WHERE id = ?').run(bcrypt.hashSync(newPassword, 10), req.user.id)
  res.json({ message: '密码修改成功' })
})

// ============ SMTP Email Notification ============
const sendNotificationEmail = async (name, phone, email, company, message) => {
  try {
    const settings = db.prepare('SELECT key, value FROM site_settings').all()
    const cfg = {}
    settings.forEach(s => { cfg[s.key] = s.value })
    if (cfg.smtp_enabled !== '1' && cfg.smtp_enabled !== 1) return
    if (!cfg.smtp_host || !cfg.smtp_user || !cfg.smtp_pass || !cfg.smtp_to) return
    const transporter = nodemailer.createTransport({
      host: cfg.smtp_host,
      port: parseInt(cfg.smtp_port) || 465,
      secure: (parseInt(cfg.smtp_port) || 465) === 465,
      auth: { user: cfg.smtp_user, pass: cfg.smtp_pass }
    })
    const recipients = cfg.smtp_to.split(',').map(s => s.trim()).filter(Boolean)
    if (recipients.length === 0) return
    await transporter.sendMail({
      from: cfg.smtp_from || cfg.smtp_user,
      to: recipients.join(', '),
      subject: `[幻城网安] 新留言 - ${name}`,
      html: `<h3>网站新留言</h3>
        <p><strong>姓名：</strong>${name}</p>
        ${phone ? `<p><strong>电话：</strong>${phone}</p>` : ''}
        ${email ? `<p><strong>邮箱：</strong>${email}</p>` : ''}
        ${company ? `<p><strong>公司：</strong>${company}</p>` : ''}
        <p><strong>留言：</strong>${message}</p>
        <hr><p style="color:#999;font-size:12px;">此邮件由系统自动发送</p>`
    })
    console.log('[SMTP] 通知邮件发送成功')
  } catch (e) {
    console.error('[SMTP] 邮件发送失败:', e.message)
  }
}

// ============ User Management API ============
app.get('/api/users', authMiddleware, (req, res) => {
  const users = db.prepare('SELECT id, username, created_at FROM admin_users ORDER BY id').all()
  res.json(users)
})

app.post('/api/users', authMiddleware, validateRequired(['username', 'password']), (req, res) => {
  const { username, password } = req.body
  if (password.length < 6) return res.status(400).json({ error: '密码长度至少6位' })
  try {
    const result = db.prepare('INSERT INTO admin_users (username, password) VALUES (?, ?)')
      .run(username, bcrypt.hashSync(password, 10))
    res.json({ id: result.lastInsertRowid, message: '用户创建成功' })
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error: '用户名已存在' })
    throw e
  }
})

app.put('/api/users/:id', authMiddleware, (req, res) => {
  const { username } = req.body
  if (!username) return res.status(400).json({ error: '用户名不能为空' })
  try {
    db.prepare('UPDATE admin_users SET username = ? WHERE id = ?').run(username, req.params.id)
    res.json({ message: '更新成功' })
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error: '用户名已存在' })
    throw e
  }
})

app.put('/api/users/:id/password', authMiddleware, (req, res) => {
  const { newPassword } = req.body
  if (!newPassword || newPassword.length < 6) return res.status(400).json({ error: '密码长度至少6位' })
  db.prepare('UPDATE admin_users SET password = ? WHERE id = ?').run(bcrypt.hashSync(newPassword, 10), req.params.id)
  res.json({ message: '密码重置成功' })
})

app.delete('/api/users/:id', authMiddleware, (req, res) => {
  if (parseInt(req.params.id) === req.user.id) return res.status(400).json({ error: '不能删除自己' })
  db.prepare('DELETE FROM admin_users WHERE id = ?').run(req.params.id)
  res.json({ message: '用户已删除' })
})

// ============ Upload API ============
app.post('/api/upload', authMiddleware, upload.single('file'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: '请选择文件' })
  res.json({ url: `/uploads/${req.file.filename}`, filename: req.file.filename })
})

// ============ Site Settings API ============
app.get('/api/settings', (req, res) => {
  const settings = db.prepare('SELECT key, value FROM site_settings').all()
  const result = {}
  settings.forEach(s => { result[s.key] = s.value })
  res.json(result)
})

app.put('/api/settings', authMiddleware, (req, res) => {
  const stmt = db.prepare('INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES (?, ?, CURRENT_TIMESTAMP)')
  const transaction = db.transaction((settings) => {
    for (const [key, value] of Object.entries(settings)) {
      stmt.run(key, value)
    }
  })
  transaction(req.body)
  res.json({ message: '设置已保存' })
})

// ============ Banners API ============
app.get('/api/banners', (req, res) => {
  const banners = db.prepare('SELECT * FROM banners WHERE is_active = 1 ORDER BY sort_order').all()
  res.json(banners)
})

app.get('/api/banners/all', authMiddleware, (req, res) => {
  const banners = db.prepare('SELECT * FROM banners ORDER BY sort_order').all()
  res.json(banners)
})

app.post('/api/banners', authMiddleware, validateRequired(['title']), (req, res) => {
  const { title, subtitle, image, link, media_type, video_url, sort_order, is_active } = req.body
  const result = db.prepare('INSERT INTO banners (title, subtitle, image, link, media_type, video_url, sort_order, is_active) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .run(title, subtitle, image, link, media_type || 'image', video_url, sort_order || 0, is_active !== undefined ? is_active : 1)
  res.json({ id: result.lastInsertRowid, message: '创建成功' })
})

app.put('/api/banners/:id', authMiddleware, (req, res) => {
  const { title, subtitle, image, link, media_type, video_url, sort_order, is_active } = req.body
  db.prepare('UPDATE banners SET title=?, subtitle=?, image=?, link=?, media_type=?, video_url=?, sort_order=?, is_active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
    .run(title, subtitle, image, link, media_type || 'image', video_url, sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id)
  res.json({ message: '更新成功' })
})

app.delete('/api/banners/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM banners WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

// ============ Services API ============
app.get('/api/services', (req, res) => {
  const { category } = req.query
  let services
  if (category) {
    services = db.prepare('SELECT * FROM services WHERE is_active = 1 AND category = ? ORDER BY sort_order').all(category)
  } else {
    services = db.prepare('SELECT * FROM services WHERE is_active = 1 ORDER BY category, sort_order').all()
  }
  res.json(services)
})

app.get('/api/services/all', authMiddleware, (req, res) => {
  const services = db.prepare('SELECT * FROM services ORDER BY category, sort_order').all()
  res.json(services)
})

app.get('/api/services/:id', (req, res) => {
  const service = db.prepare('SELECT * FROM services WHERE id = ?').get(req.params.id)
  if (!service) return res.status(404).json({ error: '服务不存在' })
  res.json(service)
})

app.post('/api/services', authMiddleware, validateRequired(['title', 'category']), (req, res) => {
  const { category, title, short_desc, description, icon, image, features, sort_order, is_active } = req.body
  const result = db.prepare('INSERT INTO services (category, title, short_desc, description, icon, image, features, sort_order, is_active) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(category, title, short_desc, description, icon, image, features, sort_order || 0, is_active !== undefined ? is_active : 1)
  res.json({ id: result.lastInsertRowid, message: '创建成功' })
})

app.put('/api/services/:id', authMiddleware, (req, res) => {
  const { category, title, short_desc, description, icon, image, features, sort_order, is_active } = req.body
  db.prepare('UPDATE services SET category=?, title=?, short_desc=?, description=?, icon=?, image=?, features=?, sort_order=?, is_active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
    .run(category, title, short_desc, description, icon, image, features, sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id)
  res.json({ message: '更新成功' })
})

app.delete('/api/services/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM services WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

// ============ News API ============
app.get('/api/news', (req, res) => {
  const { category, page = 1, limit = 10 } = req.query
  const offset = (page - 1) * limit
  let news, total
  if (category) {
    total = db.prepare('SELECT COUNT(*) as count FROM news WHERE is_published = 1 AND category = ?').get(category).count
    news = db.prepare('SELECT * FROM news WHERE is_published = 1 AND category = ? ORDER BY created_at DESC LIMIT ? OFFSET ?').all(category, Number(limit), offset)
  } else {
    total = db.prepare('SELECT COUNT(*) as count FROM news WHERE is_published = 1').get().count
    news = db.prepare('SELECT * FROM news WHERE is_published = 1 ORDER BY created_at DESC LIMIT ? OFFSET ?').all(Number(limit), offset)
  }
  res.json({ list: news, total, page: Number(page), limit: Number(limit) })
})

app.get('/api/news/all', authMiddleware, (req, res) => {
  const news = db.prepare('SELECT * FROM news ORDER BY created_at DESC').all()
  res.json(news)
})

app.get('/api/news/:id', (req, res) => {
  const newsItem = db.prepare('SELECT * FROM news WHERE id = ?').get(req.params.id)
  if (!newsItem) return res.status(404).json({ error: '新闻不存在' })
  db.prepare('UPDATE news SET view_count = view_count + 1 WHERE id = ?').run(req.params.id)
  res.json(newsItem)
})

app.post('/api/news', authMiddleware, validateRequired(['title', 'content']), (req, res) => {
  const { title, summary, content, cover_image, category, author, is_published } = req.body
  const result = db.prepare('INSERT INTO news (title, summary, content, cover_image, category, author, is_published) VALUES (?,?,?,?,?,?,?)')
    .run(title, summary, content, cover_image, category || 'company', author, is_published !== undefined ? is_published : 1)
  res.json({ id: result.lastInsertRowid, message: '创建成功' })
})

app.put('/api/news/:id', authMiddleware, (req, res) => {
  const { title, summary, content, cover_image, category, author, is_published } = req.body
  db.prepare('UPDATE news SET title=?, summary=?, content=?, cover_image=?, category=?, author=?, is_published=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
    .run(title, summary, content, cover_image, category, author, is_published !== undefined ? is_published : 1, req.params.id)
  res.json({ message: '更新成功' })
})

app.delete('/api/news/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM news WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

// ============ Partners API ============
app.get('/api/partners', (req, res) => {
  const { category } = req.query
  let partners
  if (category) {
    partners = db.prepare('SELECT * FROM partners WHERE is_active = 1 AND category = ? ORDER BY sort_order').all(category)
  } else {
    partners = db.prepare('SELECT * FROM partners WHERE is_active = 1 ORDER BY sort_order').all()
  }
  res.json(partners)
})

app.get('/api/partners/all', authMiddleware, (req, res) => {
  const partners = db.prepare('SELECT * FROM partners ORDER BY sort_order').all()
  res.json(partners)
})

app.post('/api/partners', authMiddleware, validateRequired(['name']), (req, res) => {
  const { name, logo, description, link, category, sort_order, is_active } = req.body
  const result = db.prepare('INSERT INTO partners (name, logo, description, link, category, sort_order, is_active) VALUES (?,?,?,?,?,?,?)')
    .run(name, logo, description, link, category || 'cooperation', sort_order || 0, is_active !== undefined ? is_active : 1)
  res.json({ id: result.lastInsertRowid, message: '创建成功' })
})

app.put('/api/partners/:id', authMiddleware, (req, res) => {
  const { name, logo, description, link, category, sort_order, is_active } = req.body
  db.prepare('UPDATE partners SET name=?, logo=?, description=?, link=?, category=?, sort_order=?, is_active=? WHERE id=?')
    .run(name, logo, description, link, category, sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id)
  res.json({ message: '更新成功' })
})

app.delete('/api/partners/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM partners WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

// ============ Training Courses API ============
app.get('/api/training', (req, res) => {
  const { category } = req.query
  let courses
  if (category) {
    courses = db.prepare('SELECT * FROM training_courses WHERE is_active = 1 AND category = ? ORDER BY sort_order').all(category)
  } else {
    courses = db.prepare('SELECT * FROM training_courses WHERE is_active = 1 ORDER BY sort_order').all()
  }
  res.json(courses)
})

app.get('/api/training/all', authMiddleware, (req, res) => {
  const courses = db.prepare('SELECT * FROM training_courses ORDER BY sort_order').all()
  res.json(courses)
})

app.get('/api/training/:id', (req, res) => {
  const course = db.prepare('SELECT * FROM training_courses WHERE id = ?').get(req.params.id)
  if (!course) return res.status(404).json({ error: '课程不存在' })
  res.json(course)
})

app.post('/api/training', authMiddleware, validateRequired(['title', 'category']), (req, res) => {
  const { title, category, description, content, image, video_url, duration, target_audience, features, sort_order, is_active } = req.body
  const result = db.prepare('INSERT INTO training_courses (title, category, description, content, image, video_url, duration, target_audience, features, sort_order, is_active) VALUES (?,?,?,?,?,?,?,?,?,?,?)')
    .run(title, category, description, content, image, video_url, duration, target_audience, features, sort_order || 0, is_active !== undefined ? is_active : 1)
  res.json({ id: result.lastInsertRowid, message: '创建成功' })
})

app.put('/api/training/:id', authMiddleware, (req, res) => {
  const { title, category, description, content, image, video_url, duration, target_audience, features, sort_order, is_active } = req.body
  db.prepare('UPDATE training_courses SET title=?, category=?, description=?, content=?, image=?, video_url=?, duration=?, target_audience=?, features=?, sort_order=?, is_active=?, updated_at=CURRENT_TIMESTAMP WHERE id=?')
    .run(title, category, description, content, image, video_url, duration, target_audience, features, sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id)
  res.json({ message: '更新成功' })
})

app.delete('/api/training/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM training_courses WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

// ============ Cases API ============
app.get('/api/cases', (req, res) => {
  const { category } = req.query
  let cases
  if (category) {
    cases = db.prepare('SELECT * FROM cases WHERE is_active = 1 AND category = ? ORDER BY sort_order').all(category)
  } else {
    cases = db.prepare('SELECT * FROM cases WHERE is_active = 1 ORDER BY sort_order').all()
  }
  res.json(cases)
})

app.get('/api/cases/all', authMiddleware, (req, res) => {
  const cases = db.prepare('SELECT * FROM cases ORDER BY sort_order').all()
  res.json(cases)
})

app.get('/api/cases/:id', (req, res) => {
  const caseItem = db.prepare('SELECT * FROM cases WHERE id = ?').get(req.params.id)
  if (!caseItem) return res.status(404).json({ error: '案例不存在' })
  res.json(caseItem)
})

app.post('/api/cases', authMiddleware, validateRequired(['title']), (req, res) => {
  const { title, category, description, content, image, client, result, sort_order, is_active } = req.body
  const r = db.prepare('INSERT INTO cases (title, category, description, content, image, client, result, sort_order, is_active) VALUES (?,?,?,?,?,?,?,?,?)')
    .run(title, category, description, content, image, client, result, sort_order || 0, is_active !== undefined ? is_active : 1)
  res.json({ id: r.lastInsertRowid, message: '创建成功' })
})

app.put('/api/cases/:id', authMiddleware, (req, res) => {
  const { title, category, description, content, image, client, result, sort_order, is_active } = req.body
  db.prepare('UPDATE cases SET title=?, category=?, description=?, content=?, image=?, client=?, result=?, sort_order=?, is_active=? WHERE id=?')
    .run(title, category, description, content, image, client, result, sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id)
  res.json({ message: '更新成功' })
})

app.delete('/api/cases/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM cases WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

// ============ Team Members API ============
app.get('/api/team', (req, res) => {
  const team = db.prepare('SELECT * FROM team_members WHERE is_active = 1 ORDER BY sort_order').all()
  res.json(team)
})

app.get('/api/team/all', authMiddleware, (req, res) => {
  const team = db.prepare('SELECT * FROM team_members ORDER BY sort_order').all()
  res.json(team)
})

app.post('/api/team', authMiddleware, validateRequired(['name']), (req, res) => {
  const { name, title, description, avatar, sort_order, is_active } = req.body
  const result = db.prepare('INSERT INTO team_members (name, title, description, avatar, sort_order, is_active) VALUES (?,?,?,?,?,?)')
    .run(name, title, description, avatar, sort_order || 0, is_active !== undefined ? is_active : 1)
  res.json({ id: result.lastInsertRowid, message: '创建成功' })
})

app.put('/api/team/:id', authMiddleware, (req, res) => {
  const { name, title, description, avatar, sort_order, is_active } = req.body
  db.prepare('UPDATE team_members SET name=?, title=?, description=?, avatar=?, sort_order=?, is_active=? WHERE id=?')
    .run(name, title, description, avatar, sort_order || 0, is_active !== undefined ? is_active : 1, req.params.id)
  res.json({ message: '更新成功' })
})

app.delete('/api/team/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM team_members WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

// ============ Contact Messages API ============
const contactLimiter = (() => {
  const attempts = new Map()
  return (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress
    const now = Date.now()
    const record = attempts.get(ip) || { count: 0, start: now }
    if (now - record.start > 60000) { record.count = 0; record.start = now }
    record.count++
    attempts.set(ip, record)
    if (record.count > 5) return res.status(429).json({ error: '操作过于频繁，请稍后再试' })
    next()
  }
})()
app.post('/api/contact', contactLimiter, (req, res) => {
  const { name, phone, email, company, message } = req.body
  if (!name || !message) return res.status(400).json({ error: '请填写必要信息' })
  db.prepare('INSERT INTO contact_messages (name, phone, email, company, message) VALUES (?,?,?,?,?)')
    .run(name, phone, email, company, message)
  sendNotificationEmail(name, phone, email, company, message)
  res.json({ message: '提交成功，我们会尽快联系您！' })
})

app.get('/api/contact', authMiddleware, (req, res) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all()
  res.json(messages)
})

app.put('/api/contact/:id/read', authMiddleware, (req, res) => {
  db.prepare('UPDATE contact_messages SET is_read = 1 WHERE id = ?').run(req.params.id)
  res.json({ message: '已标记为已读' })
})

app.delete('/api/contact/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

// ============ Nav Menus API ============
app.get('/api/nav-menus', (req, res) => {
  const menus = db.prepare('SELECT * FROM nav_menus WHERE is_active = 1 ORDER BY sort_order').all()
  res.json(menus)
})

app.get('/api/nav-menus/all', authMiddleware, (req, res) => {
  const menus = db.prepare('SELECT * FROM nav_menus ORDER BY sort_order').all()
  res.json(menus)
})

app.post('/api/nav-menus', authMiddleware, validateRequired(['name']), (req, res) => {
  const { parent_id, name, path, icon, sort_order, is_active, open_in_new } = req.body
  const result = db.prepare('INSERT INTO nav_menus (parent_id, name, path, icon, sort_order, is_active, open_in_new) VALUES (?,?,?,?,?,?,?)')
    .run(parent_id || null, name, path, icon, sort_order || 0, is_active !== undefined ? is_active : 1, open_in_new || 0)
  res.json({ id: result.lastInsertRowid, message: '创建成功' })
})

app.put('/api/nav-menus/:id', authMiddleware, (req, res) => {
  const { parent_id, name, path, icon, sort_order, is_active, open_in_new } = req.body
  db.prepare('UPDATE nav_menus SET parent_id=?, name=?, path=?, icon=?, sort_order=?, is_active=?, open_in_new=? WHERE id=?')
    .run(parent_id || null, name, path, icon, sort_order || 0, is_active !== undefined ? is_active : 1, open_in_new || 0, req.params.id)
  res.json({ message: '更新成功' })
})

app.delete('/api/nav-menus/:id', authMiddleware, (req, res) => {
  // Also delete children
  db.prepare('DELETE FROM nav_menus WHERE parent_id = ?').run(req.params.id)
  db.prepare('DELETE FROM nav_menus WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

app.put('/api/nav-menus/sort', authMiddleware, (req, res) => {
  const { items } = req.body
  if (!Array.isArray(items)) return res.status(400).json({ error: '参数格式错误' })
  const stmt = db.prepare('UPDATE nav_menus SET sort_order = ? WHERE id = ?')
  const transaction = db.transaction(() => {
    for (let i = 0; i < items.length; i++) {
      stmt.run(i + 1, items[i])
    }
  })
  transaction()
  res.json({ message: '排序已更新' })
})

// ============ Themes API ============
app.get('/api/themes', (req, res) => {
  const themes = db.prepare('SELECT * FROM themes ORDER BY sort_order').all()
  res.json(themes)
})

app.get('/api/themes/active', (req, res) => {
  const theme = db.prepare('SELECT * FROM themes WHERE is_active = 1').get()
  if (!theme) return res.json(null)
  const settings = db.prepare('SELECT setting_key, setting_value FROM theme_settings WHERE theme_id = ?').all(theme.id)
  const settingsObj = {}
  settings.forEach(s => { settingsObj[s.setting_key] = s.setting_value })
  res.json({ ...theme, settings: settingsObj })
})

app.get('/api/themes/:id', (req, res) => {
  const theme = db.prepare('SELECT * FROM themes WHERE id = ?').get(req.params.id)
  if (!theme) return res.status(404).json({ error: '主题不存在' })
  const settings = db.prepare('SELECT setting_key, setting_value FROM theme_settings WHERE theme_id = ?').all(theme.id)
  const settingsObj = {}
  settings.forEach(s => { settingsObj[s.setting_key] = s.setting_value })
  res.json({ ...theme, settings: settingsObj })
})

app.post('/api/themes', authMiddleware, validateRequired(['name', 'display_name']), (req, res) => {
  const { name, display_name, description, preview_image, sort_order, settings } = req.body
  const result = db.prepare('INSERT INTO themes (name, display_name, description, preview_image, sort_order) VALUES (?,?,?,?,?)')
    .run(name, display_name, description, preview_image, sort_order || 0)
  const themeId = result.lastInsertRowid
  if (settings && typeof settings === 'object') {
    const stmt = db.prepare('INSERT INTO theme_settings (theme_id, setting_key, setting_value) VALUES (?, ?, ?)')
    const transaction = db.transaction(() => {
      for (const [key, value] of Object.entries(settings)) {
        stmt.run(themeId, key, String(value))
      }
    })
    transaction()
  }
  res.json({ id: themeId, message: '创建成功' })
})

app.put('/api/themes/:id', authMiddleware, (req, res) => {
  const { display_name, description, preview_image, sort_order } = req.body
  db.prepare('UPDATE themes SET display_name=?, description=?, preview_image=?, sort_order=? WHERE id=?')
    .run(display_name, description, preview_image, sort_order || 0, req.params.id)
  // Update settings if provided
  if (req.body.settings && typeof req.body.settings === 'object') {
    const deleteStmt = db.prepare('DELETE FROM theme_settings WHERE theme_id = ?')
    const insertStmt = db.prepare('INSERT INTO theme_settings (theme_id, setting_key, setting_value) VALUES (?, ?, ?)')
    const transaction = db.transaction(() => {
      deleteStmt.run(req.params.id)
      for (const [key, value] of Object.entries(req.body.settings)) {
        insertStmt.run(Number(req.params.id), key, String(value))
      }
    })
    transaction()
  }
  res.json({ message: '更新成功' })
})

app.delete('/api/themes/:id', authMiddleware, (req, res) => {
  const theme = db.prepare('SELECT * FROM themes WHERE id = ?').get(req.params.id)
  if (theme && theme.is_active) return res.status(400).json({ error: '不能删除当前使用的主题' })
  db.prepare('DELETE FROM themes WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

app.put('/api/themes/activate/:id', authMiddleware, (req, res) => {
  db.prepare('UPDATE themes SET is_active = 0').run()
  db.prepare('UPDATE themes SET is_active = 1 WHERE id = ?').run(req.params.id)
  res.json({ message: '主题已切换' })
})

// ============ Pages API (for dynamic nav menu pages) ============
app.get('/api/pages/:slug', (req, res) => {
  const page = db.prepare('SELECT * FROM site_pages WHERE slug = ? AND is_active = 1').get(req.params.slug)
  if (!page) return res.status(404).json({ error: '页面不存在' })
  res.json(page)
})

app.get('/api/pages', authMiddleware, (req, res) => {
  const pages = db.prepare('SELECT * FROM site_pages ORDER BY created_at DESC').all()
  res.json(pages)
})

app.post('/api/pages', authMiddleware, (req, res) => {
  const { slug, title, subtitle, content, is_active } = req.body
  if (!slug || !title) return res.status(400).json({ error: '缺少必要字段' })
  try {
    const result = db.prepare('INSERT INTO site_pages (slug, title, subtitle, content, is_active) VALUES (?,?,?,?,?)')
      .run(slug, title, subtitle || '', content || '', is_active !== undefined ? is_active : 1)
    res.json({ id: result.lastInsertRowid, message: '创建成功' })
  } catch (e) {
    if (e.message.includes('UNIQUE')) return res.status(400).json({ error: '页面标识已存在' })
    throw e
  }
})

app.put('/api/pages/:id', authMiddleware, (req, res) => {
  const { slug, title, subtitle, content, is_active } = req.body
  db.prepare('UPDATE site_pages SET slug=?, title=?, subtitle=?, content=?, is_active=? WHERE id=?')
    .run(slug, title, subtitle || '', content || '', is_active !== undefined ? is_active : 1, req.params.id)
  res.json({ message: '更新成功' })
})

app.delete('/api/pages/:id', authMiddleware, (req, res) => {
  db.prepare('DELETE FROM site_pages WHERE id = ?').run(req.params.id)
  res.json({ message: '删除成功' })
})

// ============ Dashboard Stats API ============
app.get('/api/stats', authMiddleware, (req, res) => {
  const stats = {
    banners: db.prepare('SELECT COUNT(*) as count FROM banners').get().count,
    services: db.prepare('SELECT COUNT(*) as count FROM services').get().count,
    news: db.prepare('SELECT COUNT(*) as count FROM news').get().count,
    partners: db.prepare('SELECT COUNT(*) as count FROM partners').get().count,
    training: db.prepare('SELECT COUNT(*) as count FROM training_courses').get().count,
    cases: db.prepare('SELECT COUNT(*) as count FROM cases').get().count,
    contacts: db.prepare('SELECT COUNT(*) as count FROM contact_messages WHERE is_read = 0').get().count,
    team: db.prepare('SELECT COUNT(*) as count FROM team_members').get().count
  }
  res.json(stats)
})

// Global error handler - prevent SQL errors from leaking stack traces
app.use((err, req, res, next) => {
  console.error(`[SERVER ERROR] ${req.method} ${req.path}:`, err.message)
  res.status(500).json({ error: '服务器内部错误，请稍后重试' })
})

// SPA fallback - serve index.html for all non-API routes in production
if (existsSync(distDir)) {
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api') && !req.path.startsWith('/uploads')) {
      res.sendFile(join(distDir, 'index.html'))
    }
  })
}

app.listen(PORT, () => {
  console.log(`
  ╔══════════════════════════════════════════╗
  ║  新疆幻城网安科技 - 企业官网服务已启动    ║
  ║  后端API: http://localhost:${PORT}          ║
  ╚══════════════════════════════════════════╝
  `)
})
