<script setup>
import BookEditor from '@/components/BookEditor.vue'
</script>

<template>
  <BookEditor :book-id="$route.params.id" />
</template>
