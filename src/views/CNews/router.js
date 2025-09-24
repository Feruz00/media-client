const cnewsRoutes = [
  {
    name: 'cnews',
    path: '/cnews',
    component: () => import('./Page.vue'),
  },
  {
    name: 'cnews-item',
    path: '/cnews/:id',
    component: () => import('./PageDetail.vue'),
  },
]

export default cnewsRoutes
