import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import App from '@/App.vue'

describe('App.vue', () => {
  it('updates the visible status when the task is toggled', async () => {
    const wrapper = mount(App)
    expect(wrapper.get('[role="status"]').text()).toBe('Pending')

    await wrapper.get('button').trigger('click')
    expect(wrapper.get('[role="status"]').text()).toBe('Complete')

    await wrapper.get('button').trigger('click')
    expect(wrapper.get('[role="status"]').text()).toBe('Pending')
  })
})
