const homeRoutes = [
  {
    name: 'home',
    path: '/',
    component: () => import('./Page.vue'),
  },
  {
    name: 'watch',
    path: '/watch/:id',
    component: () => import('./PageDetail.vue'),
  },
]
export default homeRoutes
