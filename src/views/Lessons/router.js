const lessonsRoutes = [
  {
    name: 'lessons',
    path: '/lessons',
    component: () => import('./Page.vue'),
  },
  {
    name: 'lessons-item',
    path: '/lessons/:courseId',
    component: () => import('./PageDetail.vue'),
  },
  {
    name: 'lessons-item-media',
    path: '/lessons/:courseId/:mediaId',
    component: () => import('./LessonMedia.vue'),
  },
]

export default lessonsRoutes
