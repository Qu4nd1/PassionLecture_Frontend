<script setup>
import { watch } from 'vue'
import { RouterView, useRoute, useRouter } from 'vue-router'
import { user } from '@/services/session'
import Header from './components/Header.vue'
import Footer from './components/Footer.vue'

const route = useRoute()
const router = useRouter()

watch(user, (member) => {
  if (!member && route.meta.requiresAuth) {
    router.replace({ name: 'login', query: { redirect: route.fullPath } })
  }
})
</script>

<template>
  <Header />
  <RouterView :key="$route.path" />
  <Footer />
</template>

<style scoped></style>
