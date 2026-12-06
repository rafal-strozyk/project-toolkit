<template>
  <fieldset>
    <legend>
      Filtry produktów
    </legend>
    <label>
      Szukaj produktu
      <input
        type="search"
        :value="query"
        @input="updateQuery"
      >
    </label>
    <label>
      <input
        type="checkbox"
        :checked="availableOnly"
        @change="updateAvailability"
      >
      Tylko dostępne
    </label>
  </fieldset>
</template>

<script setup lang="ts">
defineProps<{
  query: string
  availableOnly: boolean
}>()
const emit = defineEmits<{
  'update:query': [value: string]
  'update:availableOnly': [value: boolean]
}>()
function updateQuery(event: Event) {
  if (event.target instanceof HTMLInputElement) {
    emit('update:query', event.target.value)
  }
}
function updateAvailability(event: Event) {
  if (event.target instanceof HTMLInputElement) {
    emit('update:availableOnly', event.target.checked)
  }
}
</script>
