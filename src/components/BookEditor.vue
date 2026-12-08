<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { listGenres } from '@/services/CatalogueService'
import { addBook, getBook, updateBook } from '@/services/BookService'
import { apiError } from '@/services/http'
import { canManageBook } from '@/services/session'

const props = defineProps({ bookId: String })
const router = useRouter()
const genres = ref([])
const ready = ref(false)
const loading = ref(true)
const pending = ref(false)
const error = ref('')
const form = reactive({
  title: '',
  genreId: '',
  writerName: '',
  writerSurname: '',
  editorName: '',
  releaseYear: '',
  numberOfPages: '',
  coverImage: '',
  extract: '',
  summary: '',
})

onMounted(async () => {
  try {
    const [categories, book] = await Promise.all([
      listGenres(),
      props.bookId ? getBook(props.bookId) : null,
    ])
    if (book && !canManageBook(book)) {
      error.value = 'Tu ne peux modifier que tes propres ouvrages.'
      return
    }
    genres.value = categories
    if (book) {
      for (const field of Object.keys(form)) form[field] = book[field]
    }
    ready.value = true
  } catch (failure) {
    error.value = apiError(failure, 'Impossible de charger le formulaire.')
  } finally {
    loading.value = false
  }
})

async function submit() {
  pending.value = true
  error.value = ''
  try {
    const book = props.bookId ? await updateBook(props.bookId, form) : await addBook(form)
    await router.push({ name: 'book-detail', params: { id: book.id } })
  } catch (failure) {
    error.value = apiError(failure, 'Impossible d’enregistrer cet ouvrage.')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <main class="page">
    <RouterLink class="back" :to="{ name: 'myBooks' }">← Retour aux livres</RouterLink>
    <h1 class="page-title">{{ bookId ? 'Modifier un livre' : 'Ajouter un livre' }}</h1>
    <p v-if="loading" role="status">Chargement du formulaire…</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <form v-if="ready" class="book-form" @submit.prevent="submit">
      <fieldset :disabled="pending">
        <label class="field-label"
          >Titre
          <input v-model.trim="form.title" class="field-input" maxlength="255" required />
        </label>
        <label class="field-label"
          >Catégorie
          <select v-model="form.genreId" class="field-select" required>
            <option disabled value="">Choisir une catégorie</option>
            <option v-for="genre in genres" :key="genre.id" :value="genre.id">
              {{ genre.name }}
            </option>
          </select>
        </label>
        <label class="field-label"
          >Prénom de l’auteur
          <input v-model.trim="form.writerName" class="field-input" maxlength="255" required />
        </label>
        <label class="field-label"
          >Nom de l’auteur
          <input v-model.trim="form.writerSurname" class="field-input" maxlength="255" required />
        </label>
        <label class="field-label"
          >Éditeur
          <input v-model.trim="form.editorName" class="field-input" maxlength="255" required />
        </label>
        <label class="field-label"
          >Année de parution
          <input
            v-model.number="form.releaseYear"
            class="field-input"
            type="number"
            min="1"
            max="9999"
            required
          />
        </label>
        <label class="field-label"
          >Nombre de pages
          <input
            v-model.number="form.numberOfPages"
            class="field-input"
            type="number"
            min="1"
            max="4294967295"
            required
          />
        </label>
        <label class="field-label"
          >Chemin de la couverture
          <input
            v-model.trim="form.coverImage"
            class="field-input"
            maxlength="512"
            placeholder="/images/couverture.jpg"
            required
          />
        </label>
        <label class="field-label"
          >Chemin de l’extrait PDF
          <input
            v-model.trim="form.extract"
            class="field-input"
            maxlength="512"
            placeholder="/extract/extrait.pdf"
            required
          />
        </label>
        <label class="field-label"
          >Résumé
          <textarea
            v-model.trim="form.summary"
            class="field-textarea"
            rows="5"
            maxlength="15000"
            required
          />
        </label>
        <button class="btn-rust" type="submit">{{ bookId ? 'Enregistrer' : 'Ajouter' }}</button>
      </fieldset>
    </form>
  </main>
</template>

<style scoped>
.book-form {
  margin-top: 1rem;
  max-width: 40rem;
}
.book-form fieldset {
  display: grid;
  gap: 1rem;
  padding: 0;
  border: 0;
}
.book-form button {
  justify-self: start;
}
</style>
