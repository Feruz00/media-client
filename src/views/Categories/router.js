const categoryRoutes = [
  {
    name: 'category',
    path: '/',
    component: () => import('./Page.vue'),
  },
  {
    name: 'category-item',
    path: '/:categoryId',
    component: () => import('./CategoryElements.vue'),
  },

  {
    name: 'category-media',
    path: '/:categoryId/:mediaId',
    component: () => import('./PageDetail.vue'),
  },
]

export default categoryRoutes
