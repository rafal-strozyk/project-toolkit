import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useRequestsStore = defineStore('requests', () => {
  const pendingCounts = ref(new Map<string, number>())
  const getPendingCount = (call: string) => pendingCounts.value.get(call) ?? 0
  const isPending = (call: string) => getPendingCount(call) > 0
  function start(call: string) {
    pendingCounts.value.set(call, getPendingCount(call) + 1)
  }
  function finish(call: string) {
    const next = getPendingCount(call) - 1
    if (next <= 0) {
      pendingCounts.value.delete(call)
    }
    else {
      pendingCounts.value.set(call, next)
    }
  }
  return {
    pendingCounts,
    isPending,
    start,
    finish,
  }
})
