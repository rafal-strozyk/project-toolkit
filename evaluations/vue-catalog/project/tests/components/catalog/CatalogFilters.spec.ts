import { mount } from '@vue/test-utils'
import { afterEach, describe, expect, it } from 'vitest'
import CatalogFilters from '../../../src/components/catalog/CatalogFilters.vue'

const wrappers: ReturnType<typeof mount>[] = []
afterEach(() => {
  wrappers.splice(0).forEach((wrapper) => wrapper.unmount())
})
describe('CatalogFilters.vue', () => {
  it('emits text and checkbox changes through its public contract', async () => {
    const wrapper = mount(CatalogFilters, { props: {
      query: '',
      availableOnly: false,
    } })
    wrappers.push(wrapper)
    await wrapper.get('input[type="search"]').setValue('kubek')
    await wrapper.get('input[type="checkbox"]').setValue(true)
    expect(wrapper.emitted('update:query')).toEqual([['kubek']])
    expect(wrapper.emitted('update:availableOnly')).toEqual([[true]])
    expect(wrapper.props()).toEqual({
      query: '',
      availableOnly: false,
    })
  })
  it('renders updated controlled values from the parent', async () => {
    const wrapper = mount(CatalogFilters, { props: {
      query: '',
      availableOnly: false,
    } })
    wrappers.push(wrapper)
    await wrapper.setProps({
      query: 'talerz',
      availableOnly: true,
    })
    expect(wrapper.get<HTMLInputElement>('input[type="search"]').element.value).toBe('talerz')
    expect(wrapper.get<HTMLInputElement>('input[type="checkbox"]').element.checked).toBe(true)
  })
})
