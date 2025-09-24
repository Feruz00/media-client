const shortRoutes = [
  {
    name: 'shorts',
    path: '/shorts',
    component: () => import('./Page.vue'),
  },
  {
    name: 'shorts-item',
    path: '/shorts/:mediaId',
    component: () => import('./ShortPage.vue'),
  },
]

export default shortRoutes
