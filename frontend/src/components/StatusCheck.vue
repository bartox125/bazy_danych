<script setup>
import { ref, onMounted } from 'vue'

const status = ref({ backend: '...', database: '...' })

onMounted(async () => {
  try {
    const res = await fetch('/api/health')
    status.value = await res.json()
  } catch {
    status.value = { backend: 'BŁĄD', database: 'nieznany' }
  }
})
</script>

<template>
  <p>Backend: {{ status.backend }} | Baza: {{ status.database }}</p>
</template>