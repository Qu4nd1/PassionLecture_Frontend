<script setup>
import { user } from '@/services/session'

defineProps({ book: { type: Object, required: true } })
</script>

<template>
  <article class="book">
    <div class="cover">
      <img :src="book.coverImage" :alt="book.title" loading="lazy" />
    </div>
    <p class="title">
      <RouterLink v-if="user" :to="{ name: 'book-detail', params: { id: book.id } }">{{
        book.title
      }}</RouterLink>
      <span v-else>{{ book.title }}</span>
    </p>
    <p class="author">{{ book.writerName }} {{ book.writerSurname }}</p>
    <p>
      Ajouté par
      <RouterLink v-if="user" :to="{ name: 'member', params: { id: book.postedBy.id } }">{{
        book.postedBy.pseudo
      }}</RouterLink>
      <span v-else>{{ book.postedBy.pseudo }}</span>
    </p>
  </article>
</template>

<style>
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
</style>
<style scoped>
.book {
  text-decoration: none;
}
.book .title {
  font-family: var(--font-display);
  margin: 0.65rem 0 0.2rem;
}
.book .author,
.book .rating {
  margin: 0;
  font-size: 0.8125rem;
}
.book .rating {
  color: var(--color-rust);
  margin-top: 0.25rem;
}
</style>
