import { computed, onScopeDispose, ref, shallowRef, watch } from 'vue'

import { searchCities } from '@/api/geocoding'
import { POPULAR_CITIES } from '@/data/cities'
import { isAbortError } from '@/lib/errors'
import type { City } from '@/types/city'

export const SEARCH_DEBOUNCE_MS = 350
export const MIN_QUERY_LENGTH = 2

export type CitySearchStatus = 'idle' | 'loading' | 'success' | 'error'

export function useCitySearch() {
  const query = ref('')
  const results = shallowRef<City[]>(POPULAR_CITIES)
  const status = ref<CitySearchStatus>('idle')
  const error = ref<string | null>(null)
  const isPopular = computed(() => query.value.trim().length < MIN_QUERY_LENGTH)

  let timer: number | undefined
  let controller: AbortController | null = null

  function abort(): void {
    if (timer !== undefined) {
      window.clearTimeout(timer)
      timer = undefined
    }
    controller?.abort()
    controller = null
  }

  async function run(term: string): Promise<void> {
    controller?.abort()
    const current = new AbortController()
    controller = current

    status.value = 'loading'
    error.value = null

    try {
      const found = await searchCities(term, current.signal)

      if (current.signal.aborted) return

      results.value = found
      status.value = 'success'
    } catch (caught) {
      if (current.signal.aborted || isAbortError(caught)) return

      error.value = 'Проверьте подключение к сети и попробуйте ещё раз.'
      status.value = 'error'
    }
  }

  function schedule(value: string): void {
    abort()

    const term = value.trim()

    if (term.length < MIN_QUERY_LENGTH) {
      results.value = POPULAR_CITIES
      status.value = 'idle'
      error.value = null
      return
    }

    status.value = 'loading'
    timer = window.setTimeout(() => {
      timer = undefined
      void run(term)
    }, SEARCH_DEBOUNCE_MS)
  }

  function retry(): void {
    const term = query.value.trim()
    if (term.length >= MIN_QUERY_LENGTH) void run(term)
  }

  function reset(): void {
    abort()
    query.value = ''
  }

  watch(query, schedule)
  onScopeDispose(abort)

  return {
    query,
    results,
    status,
    error,
    isPopular,
    retry,
    reset,
  }
}
