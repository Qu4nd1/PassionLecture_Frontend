import { createRouter, createWebHistory } from 'vue-router'
import BooksCatalogueView from '@/views/BooksCatalogueView.vue'
import HomeView from '@/views/HomeView.vue'
import AddBooksView from '@/views/AddBooksView.vue'
import LogInView from '@/views/LogInView.vue'
import MyBooksView from '@/views/MyBooksView.vue'
import UpdateBookView from '@/views/UpdateBookView.vue'
import BookDetailView from '@/views/BookDetailView.vue'
import MemberView from '@/views/MemberView.vue'
import { restoreSession, user } from '@/services/session'

const requiresAuth = { requiresAuth: true }
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'home', component: HomeView },
    { path: '/books', name: 'books', component: BooksCatalogueView },
    {
      path: '/books/:id(\\d+)',
      name: 'book-detail',
      component: BookDetailView,
      meta: requiresAuth,
    },
    { path: '/members/:id(\\d+)', name: 'member', component: MemberView, meta: requiresAuth },
    { path: '/myBooks/add', name: 'add-book', component: AddBooksView, meta: requiresAuth },
    { path: '/login', name: 'login', component: LogInView },
    { path: '/login/signIn', name: 'sign-in', component: LogInView, props: { signingUp: true } },
    { path: '/myBooks', name: 'myBooks', component: MyBooksView, meta: requiresAuth },
    {
      path: '/myBooks/update/:id(\\d+)',
      name: 'update-book',
      component: UpdateBookView,
      meta: requiresAuth,
    },
  ],
})

router.beforeEach(async (to) => {
  await restoreSession()
  if (to.meta.requiresAuth && !user.value) {
    return { name: 'login', query: { redirect: to.fullPath } }
  }
})

export default router
