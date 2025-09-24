const settingsRoutes = [
  {
    name: 'settings',
    path: '/settings',
    component: () => import('./Page.vue'),
    meta: { auth: true },
  },
]

export default settingsRoutes
