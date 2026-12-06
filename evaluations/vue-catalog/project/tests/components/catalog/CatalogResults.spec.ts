import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import CatalogResults from '../../../src/components/catalog/CatalogResults.vue'

const wrappers: ReturnType<typeof mount>[] = []
afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
})
describe('CatalogResults.vue', () => {
  it('renders products and then an empty state when props change', async () => {
    const wrapper = mount(CatalogResults, { props: { products: [{
      id: '1',
      name: 'Kubek',
      available: true,
    }] } })
    wrappers.push(wrapper)
    expect(wrapper.get('ul[aria-label="Wyniki wyszukiwania"]').text()).toBe('Kubek')
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
    await wrapper.setProps({ products: [] })
    expect(wrapper.find('ul').exists()).toBe(false)
    expect(wrapper.get('[role="status"]').text()).toBe('Brak produktów')
  })
})
