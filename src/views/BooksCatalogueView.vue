<script setup>
import { computed, onMounted, ref } from 'vue'
import BookCatalogueGenrePrevew from '@/components/BookCatalogueGenrePrevew.vue'
import { listBooks, listGenres } from '@/services/CatalogueService'

const books = ref([])
const genres = ref([])
const search = ref('')
const genreId = ref('')
const loading = ref(false)
const error = ref('')

const sections = computed(() =>
  genres.value
    .map((genre) => ({
      ...genre,
      books: books.value.filter((book) => book.genre.id === genre.id),
    }))
    .filter((genre) => genre.books.length > 0),
)

async function loadCatalogue() {
  loading.value = true
  error.value = ''
  try {
    const [categories, results] = await Promise.all([
      listGenres(),
      listBooks({ search: search.value.trim() || undefined, genreId: genreId.value || undefined }),
    ])
    genres.value = categories
    books.value = results
  } catch {
    error.value = 'Impossible de charger le catalogue.'
  } finally {
    loading.value = false
  }
}

onMounted(loadCatalogue)
</script>

<template>
  <main class="page">
    <header class="catalog-header">
      <h1>Catalogue</h1>
    </header>
    <form class="filters" @submit.prevent="loadCatalogue">
      <label>
        Titre ou auteur
        <input v-model="search" class="field-input" type="search" maxlength="120" />
      </label>
      <label>
        Catégorie
        <select v-model="genreId" class="field-select">
          <option value="">Toutes les catégories</option>
          <option v-for="genre in genres" :key="genre.id" :value="genre.id">{{ genre.name }}</option>
        </select>
      </label>
      <button class="btn-primary" :disabled="loading">Rechercher</button>
    </form>
    <p v-if="loading" role="status">Chargement du catalogue…</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <p v-else-if="sections.length === 0">Aucun ouvrage trouvé.</p>
    <BookCatalogueGenrePrevew
      v-for="section in sections"
      v-else
      :key="section.id"
      :books="section.books"
      :genre="section.name"
    />
  </main>
</template>

<style>
@import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,300;0,9..144,400;0,9..144,500;0,9..144,600;1,9..144,300;1,9..144,400&family=Source+Sans+3:wght@300;400;500;600&display=swap');

:root {
  --color-cream: #f5f0e8;
  --color-parchment: #ede6d6;
  --color-ink: #1a1714;
  --color-ink-light: #3d3732;
  --color-rust: #b5452a;
  --color-rust-hover: #9e3c24;
  --color-dust: #8c7b6b;
  --color-mist: #c8bfb0;
  --color-surface: #faf7f2;
  --color-border: #d4c9b8;
  --color-wash: #e8e0d0;
  --font-display: 'Fraunces', Georgia, serif;
  --font-body: 'Source Sans 3', system-ui, sans-serif;
}

*,
*::before,
*::after {
  box-sizing: border-box;
}
html {
  scroll-behavior: smooth;
}
body {
  margin: 0;
  background: var(--color-cream);
  color: var(--color-ink);
  font-family: var(--font-body);
}
a {
  color: inherit;
}
button,
input,
textarea,
select {
  font: inherit;
}

/* Mise en page et éléments réutilisés */
.page {
  max-width: 64rem;
  margin: 0 auto;
  padding: 3.5rem 1.5rem;
}
.page-title {
  font-family: var(--font-display);
  font-weight: 300;
  font-size: 2.5rem;
  margin: 0;
}
.actions {
  display: flex;
  gap: 1rem;
  margin-top: 2rem;
  flex-wrap: wrap;
}
.back {
  color: var(--color-rust);
  text-decoration: none;
  display: inline-block;
  margin-bottom: 2rem;
}

.btn-primary,
.btn-rust,
.btn-outline,
.btn-ghost {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.625rem 1.25rem;
  border-radius: 0.25rem;
  font-size: 0.875rem;
  font-weight: 500;
  cursor: pointer;
  text-decoration: none;
}
.btn-primary {
  background: var(--color-ink);
  color: var(--color-cream);
  border: none;
}
.btn-rust {
  background: var(--color-rust);
  color: var(--color-surface);
  border: none;
}
.btn-outline {
  background: transparent;
  color: var(--color-ink);
  border: 1.5px solid var(--color-ink);
}
.btn-ghost {
  background: var(--color-wash);
  color: var(--color-ink-light);
  border: none;
}

/* Champs de formulaire communs */
.field-input,
.field-textarea,
.field-select {
  width: 100%;
  padding: 0.5rem 0.75rem;
  border-radius: 0.25rem;
  border: 1px solid var(--color-mist);
  background: var(--color-cream);
  color: var(--color-ink);
}
.field-label {
  display: block;
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-ink-light);
  margin-bottom: 0.25rem;
}

/* Pied de page commun */
.site-footer {
  border-top: 1px solid var(--color-border);
  margin-top: 4rem;
}
.site-footer-inner {
  max-width: 64rem;
  margin: 0 auto;
  padding: 1.5rem;
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  color: var(--color-dust);
  font-size: 0.8125rem;
}
.site-footer p {
  margin: 0;
}
@media (max-width: 640px) {
  .page {
    padding: 2rem 1rem;
  }
  .site-footer-inner {
    flex-direction: column;
  }
}
</style>
<style scoped>
.catalog-header {
  margin-bottom: 2rem;
}
.catalog-header h1 {
  font-family: var(--font-display);
  font-weight: 300;
  font-size: 2.5rem;
  margin: 0;
}
.catalog-header p {
  color: var(--color-dust);
}

.filters {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.filters div button {
  border: 1px solid var(--color-border);
  border-radius: 999px;
  padding: 0.4rem 0.8rem;
  text-decoration: none;
  color: var(--color-ink-light);
}
.filters div button.active {
  background: var(--color-ink);
  color: var(--color-cream);
  border-color: var(--color-ink);
}
</style>
