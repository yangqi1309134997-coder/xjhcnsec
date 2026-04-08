import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    component: () => import('../views/FrontLayout.vue'),
    children: [
      { path: '', name: 'Home', component: () => import('../views/Home.vue') },
      { path: 'about', name: 'About', component: () => import('../views/About.vue') },
      { path: 'services', name: 'Services', component: () => import('../views/Services.vue') },
      { path: 'services/security', name: 'SecurityServices', component: () => import('../views/SecurityServices.vue') },
      { path: 'services/development', name: 'DevServices', component: () => import('../views/DevServices.vue') },
      { path: 'cooperation', name: 'Cooperation', component: () => import('../views/Cooperation.vue') },
      { path: 'training', name: 'Training', component: () => import('../views/Training.vue') },
      { path: 'news', name: 'News', component: () => import('../views/News.vue') },
      { path: 'news/:id', name: 'NewsDetail', component: () => import('../views/NewsDetail.vue') },
      { path: 'cases', name: 'Cases', component: () => import('../views/Cases.vue') },
      { path: 'contact', name: 'Contact', component: () => import('../views/Contact.vue') },
      { path: ':slug', name: 'GenericPage', component: () => import('../views/GenericPage.vue') }
    ]
  },
  {
    path: '/admin/login',
    name: 'AdminLogin',
    component: () => import('../admin/Login.vue')
  },
  {
    path: '/admin',
    component: () => import('../admin/AdminLayout.vue'),
    meta: { requiresAuth: true },
    children: [
      { path: '', name: 'Dashboard', component: () => import('../admin/Dashboard.vue') },
      { path: 'banners', name: 'BannerManager', component: () => import('../admin/BannerManager.vue') },
      { path: 'services', name: 'ServiceManager', component: () => import('../admin/ServiceManager.vue') },
      { path: 'news', name: 'NewsManager', component: () => import('../admin/NewsManager.vue') },
      { path: 'partners', name: 'PartnerManager', component: () => import('../admin/PartnerManager.vue') },
      { path: 'training', name: 'TrainingManager', component: () => import('../admin/TrainingManager.vue') },
      { path: 'cases', name: 'CaseManager', component: () => import('../admin/CaseManager.vue') },
      { path: 'team', name: 'TeamManager', component: () => import('../admin/TeamManager.vue') },
      { path: 'contacts', name: 'ContactManager', component: () => import('../admin/ContactManager.vue') },
      { path: 'nav-menus', name: 'NavMenuManager', component: () => import('../admin/NavMenuManager.vue') },
      { path: 'themes', name: 'ThemeManager', component: () => import('../admin/ThemeManager.vue') },
      { path: 'settings', name: 'ContentManager', component: () => import('../admin/ContentManager.vue') },
      { path: 'users', name: 'UserManager', component: () => import('../admin/UserManager.vue') }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  }
})

router.beforeEach((to, from, next) => {
  if (to.meta.requiresAuth) {
    const token = localStorage.getItem('hcnsec_token')
    if (!token) {
      next('/admin/login')
    } else {
      next()
    }
  } else {
    next()
  }
})

export default router
