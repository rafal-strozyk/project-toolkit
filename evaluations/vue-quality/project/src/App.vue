<template>
  <main class="mx-auto max-w-md p-6">
    <h1 class="text-xl font-semibold">
      {{ title }}
    </h1>
    <button
      type="button"
      class="mt-4 rounded px-3 py-2"
      @click="completed = !completed"
    >
      {{ completed ? 'Mark pending' : 'Mark complete' }}
    </button>
    <p
      class="status mt-2"
      role="status"
    >
      {{ completed ? 'Complete' : 'Pending' }}
    </p>
  </main>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { title } from '@/label'

const completed = ref(false)
</script>

<style scoped lang="scss">
.status {
  &[role="status"] {
    font-variant-numeric: tabular-nums;
  }
}
</style>
