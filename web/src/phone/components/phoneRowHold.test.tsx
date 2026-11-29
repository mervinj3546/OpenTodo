// @vitest-environment happy-dom
// OpenSpec change roomy-polish, task 5.1 (task-list-presentation "Ready-to-drag mark on a
// phone"): a phone row held ready to drag shows a grip in place of its circle and lifts.
import { describe, expect, it } from 'vitest'
import { render } from '../../ui/test-utils'
import css from '../../index.css?raw'
import { PhoneRow } from './PhoneRow'

describe('ready to drag', () => {
  it('the check button holds a hidden grip beside the circle and keeps its name and action', async () => {
    let toggled = ''
    const r = await render(<ul><PhoneRow row={{ id: 'o', title: 'Oranges', priority: 4 }} onToggle={(id) => { toggled = id }} onOpen={() => {}} /></ul>)
    const check = r.container.querySelector<HTMLButtonElement>('[data-phone-check]')!
    expect(check.getAttribute('aria-label')).toBe('Complete task')
    const grip = check.querySelector('[data-hold-grip]')!
    expect(grip.getAttribute('aria-hidden')).toBe('true')
    expect(grip.className).toMatch(/\bhidden\b/)
    expect(check.querySelector('[data-check-mark]')).not.toBeNull()
    check.click()
    expect(toggled).toBe('o')
    await r.unmount()
  })

  it('the stylesheet swaps the circle for the grip while held or dragged, and lifts a held row', () => {
    expect(css).toMatch(/\[data-phone-row\]:is\(\[data-touch-hold\], \[data-dragging\]\) \[data-phone-check\] > \[data-check-mark\] \{ display: none; \}/)
    expect(css).toMatch(/\[data-phone-row\]:is\(\[data-touch-hold\], \[data-dragging\]\) \[data-phone-check\] > \[data-hold-grip\] \{ display: flex; \}/)
    // The lift: a deep lift and an accent ring always; growth only with motion allowed.
    expect(css).toMatch(/li\[data-phone-row\]\[data-touch-hold\]:not\(\[data-dragging\]\) \{\s*z-index: 2;\s*box-shadow: var\(--shadow-3\), 0 0 0 1\.5px /)
    expect(css).toMatch(/@media \(prefers-reduced-motion: no-preference\) \{\s*:root:not\(\[data-motion="none"\]\) li\[data-phone-row\]\[data-touch-hold\]:not\(\[data-dragging\]\) \{\s*transform: scale\(1\.03\);/)
    // After the press rule's 1.01 rise, so it wins.
    expect(css.indexOf('transform: scale(1.03)')).toBeGreaterThan(css.indexOf('transform: scale(1.01)'))
  })
})
