<template>
  <section aria-label="Katalog produktów">
    <CatalogFilters
      v-model:query="query"
      v-model:available-only="availableOnly"
    />
    <CatalogResults :products="visibleProducts" />
  </section>
</template>

<script setup lang="ts">
import type { Product } from '../../types/product'
import { computed, shallowRef } from 'vue'
import CatalogFilters from './CatalogFilters.vue'
import CatalogResults from './CatalogResults.vue'

const props = defineProps<{ products: readonly Product[] }>()
const query = shallowRef('')
const availableOnly = shallowRef(false)
const visibleProducts = computed(() => {
  const normalized = query.value.trim().toLocaleLowerCase('pl-PL')
  return props.products.filter((product) =>
    product.name.toLocaleLowerCase('pl-PL').includes(normalized)
    && (!availableOnly.value || product.available),
  )
})
</script>
