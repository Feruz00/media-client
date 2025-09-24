import { createApp } from 'vue'
import { createPinia } from 'pinia'
import Toast from 'vue-toastification'

import App from './App.vue'
import router from './router'
import { QueryClient, VueQueryPlugin } from '@tanstack/vue-query'

import Progress from './includes/progress-bar'
import 'vue-toastification/dist/index.css'
import 'nprogress/nprogress.css'
import './assets/main.css'

const app = createApp(App)

const options = {
  position: 'top-right',
  timeout: 2000,
}
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 0,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
    },
  },
})

app.use(createPinia())
app.use(Toast, options)
app.use(VueQueryPlugin, queryClient)

Progress(router)

app.use(router)

app.mount('#app')
