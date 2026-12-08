<script setup>
import { onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { getMember } from '@/services/userService'
import { apiError } from '@/services/http'

const id = useRoute().params.id
const member = ref(null)
const error = ref('')
const dateFormat = new Intl.DateTimeFormat('fr-CH', { dateStyle: 'long' })

onMounted(async () => {
  try {
    member.value = await getMember(id)
  } catch (failure) {
    error.value = apiError(failure, 'Impossible de charger le profil.')
  }
})
</script>

<template>
  <main class="page">
    <RouterLink class="back" :to="{ name: 'books' }">← Retour au catalogue</RouterLink>
    <p v-if="error" role="alert">{{ error }}</p>
    <section v-else-if="member">
      <h1 class="page-title">{{ member.pseudo }}</h1>
      <p>Membre depuis le {{ dateFormat.format(new Date(member.createdAt)) }}</p>
      <dl>
        <dt>Ouvrages publiés</dt>
        <dd>{{ member.booksCount }}</dd>
        <dt>Notes attribuées</dt>
        <dd>{{ member.ratingsCount }}</dd>
        <dt>Commentaires publiés</dt>
        <dd>{{ member.commentsCount }}</dd>
      </dl>
    </section>
    <p v-else role="status">Chargement du profil…</p>
  </main>
</template>
