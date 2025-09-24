const teacherRoutes = [
  {
    name: 'teachers',
    path: '/teachers',
    component: () => import('./Page.vue'),
  },
  {
    name: 'teachers-item',
    path: '/teachers/:teacherId',
    component: () => import('./PageDetail.vue'),
  },
  {
    name: 'teachers-item-media',
    path: '/teachers/:teacherId/:mediaId',
    component: () => import('./TeacherMedia.vue'),
  },
]

export default teacherRoutes
