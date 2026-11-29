// @vitest-environment happy-dom
// OpenSpec change roomy-polish, task 1.5: the first row of an add is brought into view
// when it lands off screen, and focus stays in the field. happy-dom has no layout, so
// each element is given its box.
import { afterEach, describe, expect, it, vi } from 'vitest'
import { revealArrival } from './arrivalReveal'

function box(el: HTMLElement, get: () => { top: number; bottom: number }) {
  el.getBoundingClientRect = () => { const b = get(); return { top: b.top, bottom: b.bottom, height: b.bottom - b.top, left: 0, right: 0, width: 0, x: 0, y: b.top, toJSON: () => ({}) } as DOMRect }
}

/** A scroller (y 0–600) with a quick add field at the top and 30 rows of 50 px; the last row has just been added. */
function page(arrivedIndex: number) {
  document.body.innerHTML = '<main id="sc" style="overflow-y:auto"><input id="qa"><ul></ul></main>'
  const sc = document.getElementById('sc') as HTMLElement
  Object.defineProperty(sc, 'scrollHeight', { value: 1600 })
  Object.defineProperty(sc, 'clientHeight', { value: 600 })
  sc.scrollTop = 0
  box(sc, () => ({ top: 0, bottom: 600 }))
  const ul = sc.querySelector('ul')!
  for (let i = 0; i < 30; i++) {
    const li = document.createElement('li')
    li.dataset.taskId = `t${i}`
    if (i === arrivedIndex) li.dataset.arrived = ''
    box(li, () => ({ top: 50 + i * 50 - sc.scrollTop, bottom: 100 + i * 50 - sc.scrollTop }))
    ul.append(li)
  }
  const qa = document.getElementById('qa') as HTMLInputElement
  qa.focus()
  return { sc, qa }
}

afterEach(() => { vi.unstubAllGlobals(); document.body.innerHTML = '' })

describe('revealArrival', () => {
  it('scrolls a new row below the fold into view and leaves focus in the field', () => {
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { cb(0); return 0 })
    const { sc, qa } = page(29)
    revealArrival('t29', 400)
    expect(sc.scrollTop).toBeGreaterThan(0)
    const row = document.querySelector<HTMLElement>('[data-task-id="t29"]')!
    expect(row.getBoundingClientRect().bottom).toBeLessThanOrEqual(600)
    expect(document.activeElement).toBe(qa)
  })

  it('does not scroll for a new row already in view', () => {
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { cb(0); return 0 })
    const { sc } = page(3)
    revealArrival('t3', 400)
    expect(sc.scrollTop).toBe(0)
  })

  it('waits for the row to be drawn, and gives up after the wait', () => {
    const frames: FrameRequestCallback[] = []
    vi.stubGlobal('requestAnimationFrame', (cb: FrameRequestCallback) => { frames.push(cb); return frames.length })
    const { sc } = page(-1)
    revealArrival('t29', 400)
    frames.shift()!(0)
    expect(frames).toHaveLength(1) // not drawn yet: tries the next frame
    document.querySelector<HTMLElement>('[data-task-id="t29"]')!.dataset.arrived = ''
    frames.shift()!(0)
    expect(sc.scrollTop).toBeGreaterThan(0)
  })
})
