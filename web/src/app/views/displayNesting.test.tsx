// @vitest-environment happy-dom
// Allow tasks to be children of other tasks (roomy-polish D9): the display panel's switch.
import { describe, expect, it } from 'vitest'
import { render, waitFor } from '../../ui/test-utils'
import { DisplayOptionsBody } from './DisplayOptionsBody'

const value = { layout: 'list' as const, groupBy: 'none' as const, sortBy: 'position' as const, sortDir: 'asc' as const, showCompleted: false, hidden: [] }

describe('display panel nesting switch', () => {
  it('shows only when offered and calls back', async () => {
    const plain = await render(<DisplayOptionsBody value={value} onChange={() => {}} />)
    expect(plain.container.querySelector('[data-display-nesting]')).toBeNull()
    await plain.unmount()

    const calls: boolean[] = []
    const r = await render(<DisplayOptionsBody value={value} onChange={() => {}} nesting={{ allowed: true, onChange: (on) => calls.push(on) }} />)
    const sw = r.container.querySelector<HTMLButtonElement>('[data-display-nesting] [role="switch"]')!
    expect(r.container.querySelector('[data-display-nesting]')!.textContent).toContain('Allow tasks to be children of other tasks')
    expect(sw.getAttribute('aria-checked')).toBe('true')
    sw.click()
    await waitFor(() => calls.length === 1, 'the switch')
    expect(calls).toEqual([false])
    await r.unmount()
  })
})
