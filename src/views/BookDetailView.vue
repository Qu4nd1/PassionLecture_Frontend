<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { deleteBook, getBook } from '@/services/BookService'
import { addComment, saveRating } from '@/services/RatingService'
import { canManageBook } from '@/services/session'
import { apiError } from '@/services/http'

const id = useRoute().params.id
const router = useRouter()
const book = ref(null)
const loading = ref(true)
const error = ref('')
const notice = ref('')
const rating = ref('')
const comment = ref('')
const pending = ref(false)
const confirmingDelete = ref(false)
const dateFormat = new Intl.DateTimeFormat('fr-CH', { dateStyle: 'medium', timeStyle: 'short' })
const numberFormat = new Intl.NumberFormat('fr-CH', { maximumFractionDigits: 1 })

async function loadBook() {
  book.value = await getBook(id)
  rating.value = book.value.myRating ?? ''
}

onMounted(async () => {
  try {
    await loadBook()
  } catch (failure) {
    error.value = apiError(failure, 'Impossible de charger le livre.')
  } finally {
    loading.value = false
  }
})

async function submitRating() {
  pending.value = true
  error.value = ''
  notice.value = ''
  try {
    await saveRating(id, rating.value)
    notice.value = 'Note enregistrée.'
    await loadBook()
  } catch (failure) {
    error.value = apiError(
      failure,
      notice.value ? 'Impossible d’actualiser la moyenne.' : 'Impossible d’enregistrer la note.',
    )
  } finally {
    pending.value = false
  }
}

async function submitComment() {
  pending.value = true
  error.value = ''
  notice.value = ''
  try {
    book.value.comments.unshift(await addComment(id, comment.value))
    comment.value = ''
    notice.value = 'Commentaire publié.'
  } catch (failure) {
    error.value = apiError(failure, 'Impossible de publier le commentaire.')
  } finally {
    pending.value = false
  }
}

async function removeBook() {
  pending.value = true
  error.value = ''
  notice.value = ''
  try {
    await deleteBook(id)
    await router.replace({ name: 'myBooks' })
  } catch (failure) {
    error.value = apiError(failure, 'Impossible de supprimer cet ouvrage.')
  } finally {
    pending.value = false
  }
}
</script>

<template>
  <main class="page">
    <RouterLink class="back" :to="{ name: 'books' }">← Retour au catalogue</RouterLink>
    <p v-if="loading" role="status">Chargement du livre…</p>
    <p v-if="error" role="alert">{{ error }}</p>
    <p v-if="notice" role="status">{{ notice }}</p>
    <template v-if="book">
      <div class="detail-layout">
        <div>
          <div class="cover"><img :src="book.coverImage" :alt="book.title" /></div>
          <p>
            <a class="btn-outline" :href="book.extract" target="_blank" rel="noopener"
              >Lire un extrait PDF</a
            >
          </p>
        </div>
        <div>
          <span class="genre-pill">{{ book.genre.name }}</span>
          <h1 class="detail-title">{{ book.title }}</h1>
          <p class="author">{{ book.writerName }} {{ book.writerSurname }}</p>
          <p>
            Ajouté par
            <RouterLink :to="{ name: 'member', params: { id: book.postedBy.id } }">{{
              book.postedBy.pseudo
            }}</RouterLink>
          </p>
          <p class="description">{{ book.summary }}</p>
          <dl class="meta">
            <div>
              <dt>Année de parution</dt>
              <dd>{{ book.releaseYear }}</dd>
            </div>
            <div>
              <dt>Nombre de pages</dt>
              <dd>{{ book.numberOfPages }}</dd>
            </div>
            <div>
              <dt>Éditeur</dt>
              <dd>{{ book.editorName }}</dd>
            </div>
            <div>
              <dt>Note moyenne</dt>
              <dd v-if="book.averageRating !== null">
                {{ numberFormat.format(book.averageRating) }}/5 ({{ book.ratingsCount }} notes)
              </dd>
              <dd v-else>Aucune note</dd>
            </div>
          </dl>
          <div v-if="canManageBook(book)" class="actions">
            <RouterLink class="btn-outline" :to="{ name: 'update-book', params: { id } }"
              >Modifier</RouterLink
            >
            <button
              v-if="!confirmingDelete"
              class="btn-ghost"
              type="button"
              @click="confirmingDelete = true"
            >
              Supprimer
            </button>
            <div v-else>
              <p>Supprimer ce livre et ses avis ?</p>
              <button class="btn-rust" type="button" :disabled="pending" @click="removeBook">
                Confirmer la suppression
              </button>
              <button
                class="btn-ghost"
                type="button"
                :disabled="pending"
                @click="confirmingDelete = false"
              >
                Annuler
              </button>
            </div>
          </div>
        </div>
      </div>

      <section class="comment-form">
        <h2>Appréciation</h2>
        <form @submit.prevent="submitRating">
          <label class="field-label"
            >Votre note
            <select v-model="rating" class="field-select" required>
              <option value="" disabled>Choisir une note</option>
              <option v-for="score in [0, 1, 2, 3, 4, 5]" :key="score" :value="score">
                {{ score }}
              </option>
            </select>
          </label>
          <button class="btn-rust" type="submit" :disabled="pending">Enregistrer la note</button>
        </form>
      </section>

      <section class="comment-form">
        <h2>Commentaires</h2>
        <p v-if="book.comments.length === 0">Aucun commentaire.</p>
        <article v-for="item in book.comments" :key="item.id" class="book-comment">
          <RouterLink :to="{ name: 'member', params: { id: item.postedBy.id } }">{{
            item.postedBy.pseudo
          }}</RouterLink>
          ·
          <time :datetime="item.createdAt">{{ dateFormat.format(new Date(item.createdAt)) }}</time>
          <p>{{ item.body }}</p>
        </article>
        <form @submit.prevent="submitComment">
          <label class="field-label"
            >Votre commentaire
            <textarea
              v-model.trim="comment"
              class="field-textarea"
              rows="3"
              maxlength="2000"
              required
            />
          </label>
          <button class="btn-rust" type="submit" :disabled="pending || !comment">
            Publier le commentaire
          </button>
        </form>
      </section>
    </template>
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

/* Navigation commune */
.nav-root {
  position: sticky;
  top: 0;
  z-index: 40;
  background: var(--color-cream);
  border-bottom: 1px solid var(--color-border);
}
.nav-inner {
  max-width: 64rem;
  margin: 0 auto;
  padding: 0 1.5rem;
  min-height: 4rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}
.nav-logo {
  font-family: var(--font-display);
  font-size: 1.25rem;
  text-decoration: none;
}
.nav-links {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  flex-wrap: wrap;
}
.nav-link {
  font-size: 0.875rem;
  font-weight: 500;
  color: var(--color-ink-light);
  text-decoration: none;
  border-bottom: 1.5px solid transparent;
  padding-bottom: 2px;
}
.nav-link.active {
  color: var(--color-rust);
  border-bottom-color: var(--color-rust);
}
.nav-auth-btn {
  font-size: 0.8125rem;
  font-weight: 500;
  padding: 0.375rem 1rem;
  border-radius: 0.25rem;
  border: 1.5px solid var(--color-ink);
  background: transparent;
  text-decoration: none;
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
.genre-pill {
  font-size: 0.75rem;
  color: var(--color-rust);
  background: #b5452a11;
  padding: 0.15rem 0.45rem;
  border-radius: 999px;
}

.cover {
  aspect-ratio: 5/7;
  overflow: hidden;
  background: var(--color-wash);
}
.cover img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.author,
.rating {
  color: var(--color-dust);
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

@media (max-width: 700px) {
  .nav-inner {
    align-items: flex-start;
    padding-top: 1rem;
    padding-bottom: 1rem;
    flex-direction: column;
  }
  .nav-links {
    gap: 0.75rem;
  }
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
.detail-layout {
  display: grid;
  grid-template-columns: 220px 1fr;
  gap: 3rem;
  margin-bottom: 4rem;
}
.detail-title {
  font-family: var(--font-display);
  font-weight: 300;
  font-size: 2.75rem;
  line-height: 1.1;
  margin: 0.75rem 0 0.5rem;
}
.description {
  color: var(--color-ink-light);
  line-height: 1.75;
  margin: 1.5rem 0;
}
.meta {
  border-top: 1px solid var(--color-border);
}
.meta div {
  display: grid;
  grid-template-columns: 160px 1fr;
  gap: 1rem;
  padding: 0.8rem 0;
  border-bottom: 1px solid var(--color-border);
}
.meta dt {
  color: var(--color-dust);
}
.meta dd {
  margin: 0;
}
.comment-form {
  margin-top: 2rem;
  padding: 1.5rem;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 0.4rem;
}
.comment-form form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

@media (max-width: 700px) {
  .detail-layout {
    grid-template-columns: 1fr;
  }
  .detail-layout > div:first-child {
    max-width: 180px;
  }
}
</style>
