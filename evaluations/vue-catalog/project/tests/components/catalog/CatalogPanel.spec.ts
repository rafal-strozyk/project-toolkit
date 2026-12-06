import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import { CatalogPanel } from '../../../src/components/catalog'

const products = Object.freeze([
  Object.freeze({
    id: '1',
    name: 'Kubek biały',
    available: true,
  }),
  Object.freeze({
    id: '2',
    name: 'Kubek czarny',
    available: false,
  }),
  Object.freeze({
    id: '3',
    name: 'Talerz',
    available: true,
  }),
])
const resultsList = 'ul[aria-label="Wyniki wyszukiwania"]'
const wrappers: ReturnType<typeof mount>[] = []
function create() {
  const wrapper = mount(CatalogPanel, { props: { products } })
  wrappers.push(wrapper)
  return wrapper
}
afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
})
describe('CatalogPanel.vue', () => {
  it('normalizes search text and combines it with availability', async () => {
    const wrapper = create()
    await wrapper.get('input[type="search"]').setValue('  KUBEK  ')
    expect(wrapper.get(resultsList).findAll('li').map((row) => row.text())).toEqual(['Kubek biały', 'Kubek czarny'])
    await wrapper.get('input[type="checkbox"]').setValue(true)
    expect(wrapper.get(resultsList).findAll('li').map((row) => row.text())).toEqual(['Kubek biały'])
  })
  it('recovers from empty results when the user clears the query', async () => {
    const wrapper = create()
    await wrapper.get('input[type="search"]').setValue('nieistniejący')
    expect(wrapper.find(resultsList).exists()).toBe(false)
    expect(wrapper.get('[role="status"]').text()).toBe('Brak produktów')
    await wrapper.get('input[type="search"]').setValue('')
    expect(wrapper.get(resultsList).findAll('li')).toHaveLength(3)
    expect(wrapper.find('[role="status"]').exists()).toBe(false)
  })
  it('updates results after a reactive replacement of input products', async () => {
    const wrapper = create()
    await wrapper.get('input[type="search"]').setValue('kubek')
    await wrapper.setProps({ products: [{
      id: '4',
      name: 'Kubek nowy',
      available: true,
    }] })
    expect(wrapper.get(resultsList).findAll('li').map((row) => row.text())).toEqual(['Kubek nowy'])
  })
  it('keeps filters independent between two mounted instances', async () => {
    const first = create()
    const second = create()
    await first.get('input[type="checkbox"]').setValue(true)
    expect(first.get(resultsList).findAll('li')).toHaveLength(2)
    expect(second.get(resultsList).findAll('li')).toHaveLength(3)
  })
})
