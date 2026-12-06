<template>
  <ul
    v-if="products.length"
    aria-label="Wyniki wyszukiwania"
  >
    <li
      v-for="product in products"
      :key="product.id"
    >
      {{ product.name }}
    </li>
  </ul>
  <p
    v-else
    role="status"
  >
    Brak produktów
  </p>
</template>

<script setup lang="ts">
import type { Product } from '../../types/product'

defineProps<{ products: readonly Product[] }>()
</script>
