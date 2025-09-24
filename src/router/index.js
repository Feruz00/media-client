import useAuthStore from '@/stores/auth'
import categoryRoutes from '@/views/Categories/router'
import cnewsRoutes from '@/views/CNews/router'
import feedbackRoutes from '@/views/Feedback/router'
import homeRoutes from '@/views/Home/routes'
import lessonsRoutes from '@/views/Lessons/router'
import loginRoutes from '@/views/Login/routes'
import newsRoutes from '@/views/News/router'
import NotFound from '@/views/Others/NotFound.vue'
import searchRoutes from '@/views/Search/router'
import settingsRoutes from '@/views/Settings/router'
import shortRoutes from '@/views/Shorts/router'
import signupRoutes from '@/views/Signup/routes'
import teacherRoutes from '@/views/Teacher/router'
import verifyRoutes from '@/views/VerifyCode/routes'
import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  ...loginRoutes,

  // ...homeRoutes,
  ...cnewsRoutes,
  ...teacherRoutes,
  ...lessonsRoutes,
  ...newsRoutes,
  ...shortRoutes,
  ...searchRoutes,
  ...settingsRoutes,
  ...feedbackRoutes,
  ...categoryRoutes,
  ...verifyRoutes,
  ...signupRoutes,
  {
    path: '/:pathMatch(.*)*',
    name: 'not-found',
    component: NotFound,
  },
]

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
})

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  if (!authStore.isLoggedIn && !authStore.isLoading) {
    await authStore.fetchCurrentUser()
  }

  if (to.meta.auth) {
    if (!authStore.isLoggedIn) {
      return next({ name: 'login' })
    }
    return next()
  }

  return next()
})

export default router
