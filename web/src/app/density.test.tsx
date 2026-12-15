// @vitest-environment happy-dom
// Density (OpenSpec change ux-overhaul, appearance-preferences "Density
// preference"): a synced additive preference applied as an attribute, which the
// stylesheet turns into 36 px rows on fine pointers while coarse pointers keep
// 44 px targets.
import 'fake-indexeddb/auto'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { applyAppearance, readAppearance, setAppearance } from '../lib/appearance'
import { db } from '../lib/db'
import { applyOps, resetDeviceId } from '../lib/ops'
import { click, render, waitFor } from '../ui/test-utils'
import { AppearanceProvider } from './AppearanceProvider'
import { AppearanceSection } from './AppearanceSection'
import css from '../index.css?raw'
import row from './TaskRow.tsx?raw'

const root = () => document.documentElement

beforeEach(async () => {
  await db.delete()
  await db.open()
  resetDeviceId()
  root().removeAttribute('data-density')
})
afterEach(() => { root().removeAttribute('data-density') })

describe('preference', () => {
  it('reads compact, treats an unknown value as comfortable and leaves the stored value alone', async () => {
    expect(readAppearance({ density: 'compact' } as never).density).toBe('compact')
    expect(readAppearance({ density: 'roomy' } as never).density).toBe('roomy')
    expect(readAppearance({ density: 'cosy' } as never).density).toBe('comfortable')
    expect(readAppearance(null).density).toBe('comfortable')
    await applyOps([{ id: 'd1', entity: 'user_prefs', entityId: 'me', field: 'density', value: 'cosy', ts: Date.now(), device: 'phone' }] as never)
    expect((await db.userPrefs.get('me'))?.density).toBe('cosy')
    expect(await db.outbox.count()).toBe(0)
  })

  it('is written as one op and applied as data-density on the root', async () => {
    await setAppearance('density', 'compact')
    expect((await db.outbox.toArray()).map((o) => `${o.field}=${o.value}`)).toEqual(['density=compact'])
    applyAppearance({ mode: 'system', accent: 'emerald', density: 'compact' })
    expect(root().getAttribute('data-density')).toBe('compact')
    applyAppearance({ mode: 'system', accent: 'emerald', density: 'roomy' })
    expect(root().getAttribute('data-density')).toBe('roomy')
    applyAppearance({ mode: 'system', accent: 'emerald', density: 'comfortable' })
    expect(root().hasAttribute('data-density')).toBe(false)
  })

  it('the stylesheet draws roomy rows as cards with a larger title and check (roomy-density D1, D2)', () => {
    // The fill has zero specificity so hover, selected and ticked paint over it, and steps from what the list sits on.
    expect(css).toMatch(/:where\(:root\[data-density="roomy"\] \.row-pad\) \{ background-color: var\(--ot-raised\); \}/)
    expect(css).toMatch(/@media screen and \(width < 48rem\) \{ :where\(:root\[data-density="roomy"\] \.row-pad\) \{ background-color: var\(--ot-surface\); \} \}/)
    expect(css).toMatch(/:root\[data-density="roomy"\] \.row-pad \{ padding-block: 0\.75rem; padding-inline: 0\.75rem; border-radius: var\(--radius-surface\); \}/)
    expect(css).toMatch(/:root\[data-density="roomy"\] \.row-pad \[data-check-mark\] \{ width: 1\.5rem; height: 1\.5rem;/)
    expect(css).toMatch(/:root\[data-density="roomy"\] \.row-pad > \[data-row-open\] \{ min-height: 3\.5rem;/) // 56 px on a phone
    expect(css).toMatch(/font-size: max\(1\.0625rem, calc\(var\(--ot-text-list\) \+ 0\.125rem\)\)/) // at least 17 px on a phone
    // Fewer marks (D4): no grip on touch, and no empty fold slot in a list without subtasks.
    expect(css).toMatch(/@media \(pointer: coarse\) \{ :root\[data-density="roomy"\] \.row-pad > \[data-row-grip\] \{ display: none; \} \}/)
    expect(css).toMatch(/:root\[data-density="roomy"\] :is\(ul, ol, \[role="tree"\]\):not\(:has\(\[data-leading-slot\] > button\)\) \.row-pad > \[data-leading-slot\] \{ display: none; \}/)
    // The project tree (D6): a top-level project larger, heavier and one tone up; sub-projects unchanged.
    expect(css).toMatch(/:root\[data-density="roomy"\] li\[role="treeitem"\]\[aria-level="1"\] \[data-sidebar-item\] \{ font-size: calc\(var\(--ot-text-list\) \+ 0\.125rem\); font-weight: 600; \}/)
    expect(css).toMatch(/:root\[data-density="roomy"\] li\[role="treeitem"\]\[aria-level="1"\] \[data-sidebar-item\]:not\(\[aria-current\]\) \{ color: var\(--ot-text\); \}/)
    expect(css).toMatch(/:root\[data-density="roomy"\] li\[role="treeitem"\]:not\(\[aria-level="1"\]\) \[data-sidebar-item\] \{ font-size: max\(1rem, var\(--ot-text-list\)\); \}/) // sub-projects at least 16 px
    // The shape rules come after the phone row, so they outrank it.
    expect(css.indexOf(':root[data-density="roomy"] .row-pad [data-row-title]')).toBeGreaterThan(css.indexOf('[data-row-title] { font-size: calc(var(--ot-text-list) + 0.09375rem); }'))
  })

  // OpenSpec change roomy-polish, tasks 2.1-2.3: the card's edge, gap and press.
  it('a roomy card has an edge from the text colour, a light lift or a dark highlight, and 8 px between cards', () => {
    expect(css).toMatch(/:root\[data-density="roomy"\] \{ --roomy-edge: color-mix\(in oklch, var\(--ot-text\) 9%, transparent\); --row-ring: 0 0 0 1px var\(--roomy-edge\), 0 1px 3px /)
    expect(css).toMatch(/:root\[data-density="roomy"\]\[data-theme="dark"\] \{ --roomy-edge: color-mix\(in oklch, var\(--ot-text\) 12%, transparent\); --row-ring: 0 0 0 1px var\(--roomy-edge\), inset 0 1px 0 /)
    expect(css).toMatch(/html:root\[data-contrast="high"\]\[data-density="roomy"\] \{ --row-ring: 0 0 0 1px var\(--ot-border\); \}/)
    expect(css).toMatch(/:root\[data-density="roomy"\] :is\(\.row-pad, \[data-phone-row\]\) \{ box-shadow: var\(--row-ring\); \}/)
    expect(css).toMatch(/:root\[data-density="roomy"\] \.row-pad, :root\[data-density="roomy"\] \[data-phone-row\] \{ margin-block-end: 0\.5rem; \}/)
    // The current row keeps its accent bar beside the edge, on both sides.
    expect(css).toMatch(/:root\[data-density="roomy"\] \[data-phone-row\]\[aria-current="true"\] \{ box-shadow: var\(--row-ring\), inset 3px 0 0 var\(--ot-accent\); \}/)
    expect(css).toMatch(/\[aria-current="true"\]:dir\(rtl\) \{ box-shadow: var\(--row-ring\), inset -3px 0 0 var\(--ot-accent\); \}/)
    // After the phone row's own current-row bar, so it is not lost under the edge.
    expect(css.indexOf(':root[data-density="roomy"] [data-phone-row][aria-current="true"]')).toBeGreaterThan(css.indexOf('[data-phone-row][aria-current="true"] { box-shadow: inset 3px 0 0 var(--ot-accent); }'))
  })

  it('a pressed roomy card dips, then comes back up as the hold lift starts; never under reduced or no motion, nor while departing or dragged', () => {
    expect(css).toMatch(/@keyframes roomy-press \{ 0% \{ scale: 1; \} 20% \{ scale: 0\.985; \} 45% \{ scale: 0\.985; \} 100% \{ scale: 1; \} \}/)
    const press = css.slice(css.indexOf('@keyframes roomy-press'))
    expect(press).toMatch(/@media \(pointer: coarse\) and \(prefers-reduced-motion: no-preference\) \{\s*:root\[data-density="roomy"\]:not\(\[data-motion="none"\]\) :is\(\.row-pad, \[data-phone-row\]\)\[data-touch-press\]:not\(\[data-departing\], \[data-dragging\]\) \{\s*animation: roomy-press 330ms/)
  })

  it('other densities get no edge, lift, highlight or press dip', () => {
    for (const rule of css.match(/[^}]*--row-ring:[^}]*\}/g) ?? []) expect(rule).toMatch(/data-density="roomy"/)
    for (const rule of css.match(/[^{}]*\{\s*animation: roomy-press/g) ?? []) expect(rule).toMatch(/data-density="roomy"/)
  })

  it('the phone screens draw each roomy row as its own card (roomy-density D7)', () => {
    expect(css).toMatch(/:root\[data-density="roomy"\] \[data-phone-rows\] \{ overflow: visible; border-radius: 0; \}/)
    expect(css).toMatch(/:root\[data-density="roomy"\] \[data-phone-row\] \{ overflow: clip; border-radius: var\(--radius-phone-card\); align-items: center; \}/)
    expect(css).toMatch(/:root\[data-density="roomy"\] \[data-phone-row\] \+ \[data-phone-row\]::before \{ display: none; \}/)
    expect(css).toMatch(/:root\[data-density="roomy"\] \[data-phone-row\] \[data-row-title\] \{ font-size: max\(1\.0625rem, calc\(var\(--ot-text-list\) \+ 0\.125rem\)\); \}/)
    // After the phone list's own card and hairline rules, so Roomy wins at equal weight.
    expect(css.indexOf(':root[data-density="roomy"] [data-phone-rows]')).toBeGreaterThan(css.indexOf('[data-phone-rows] [data-phone-row] { border-radius: 0; }'))
  })

  it('the stylesheet tightens rows under compact and keeps touch targets on coarse pointers', () => {
    expect(css).toMatch(/\.row-pad \{ padding-block: 0\.5rem; \}/)
    expect(css).toMatch(/:root\[data-density="compact"\] \.row-pad \{ padding-block: 0\.375rem; \}/) // 32 px rows (precision-tokens D5)
    expect(css).toMatch(/:root\[data-density="compact"\] \[data-sidebar-item\] \{ min-height: 2rem/)
    expect(css).toMatch(/:root\[data-density="compact"\] \[data-group-header\] \{ min-height: 2rem; \}/)
    const coarse = css.slice(css.indexOf('@media (pointer: coarse) {\n  :root[data-density="compact"]'))
    expect(coarse).toMatch(/\.row-pad \{ padding-block: 0\.5rem; \}/)
    expect(coarse).toMatch(/\[data-sidebar-item\] \{ min-height: 2\.75rem; \}/)
    // Task rows take their padding from the density class, not a fixed utility.
    expect(row).toMatch(/rounded-control px-2 [^`]*'row-pad'/)
  })
})

describe('Appearance → Density', () => {
  it('Compact applies at once on this device and arrives on another device through sync', async () => {
    const r = await render(<AppearanceProvider><AppearanceSection /></AppearanceProvider>)
    const option = (label: string) => [...document.querySelectorAll('[data-testid="appearance-density"] [role="radio"]')].find((b) => b.textContent === label)!
    await waitFor(() => option('Comfortable')?.getAttribute('aria-checked') === 'true', 'Comfortable selected')
    await click(option('Compact'))
    await waitFor(() => option('Compact').getAttribute('aria-checked') === 'true', 'Compact selected')
    expect(root().getAttribute('data-density')).toBe('compact')
    // The other device: the op arrives by sync and the root follows without any local write.
    await applyOps([{ id: 'd2', entity: 'user_prefs', entityId: 'me', field: 'density', value: 'comfortable', ts: Date.now() + 1000, device: 'tablet' }] as never)
    await waitFor(() => !root().hasAttribute('data-density'), 'the synced density applied')
    expect(option('Comfortable').getAttribute('aria-checked')).toBe('true')
    await click(option('Roomy'))
    await waitFor(() => root().getAttribute('data-density') === 'roomy', 'Roomy applied')
    expect([...document.querySelectorAll('[data-testid="appearance-density"] [role="radio"]')].map((b) => b.textContent)).toEqual(['Compact', 'Comfortable', 'Roomy'])
    await r.unmount()
  })
})
