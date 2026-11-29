// The first row of an add, brought into view (OpenSpec change roomy-polish, design D4;
// task-list-presentation "New task arrival"): when the new row lands wholly outside the
// visible part of its list, the list scrolls just enough to show it. Only the scroller
// moves: focus stays in the field the user is typing in.
import { pinnedBottom, revealRow, scrollParent } from './revealRow'

/** Whether `row` lies wholly outside what its scroller (or the window) shows. */
export function whollyHidden(row: HTMLElement): boolean {
  const r = row.getBoundingClientRect()
  const scroller = scrollParent(row)
  const top = scroller ? pinnedBottom(scroller, row) : 0
  const bottom = scroller ? scroller.getBoundingClientRect().bottom : window.innerHeight
  return r.top >= bottom || r.bottom <= top
}

/**
 * Waits up to `waitMs` for the arriving row of `id` to be drawn (the write lands a
 * few frames after the add), then reveals it if it is hidden: once at once, so the
 * scroll starts with the growth, and once more when it has grown to its height.
 */
export function revealArrival(id: string, waitMs: number): void {
  if (typeof document === 'undefined' || typeof requestAnimationFrame !== 'function') return
  const until = performance.now() + waitMs
  const step = () => {
    const row = document.querySelector<HTMLElement>(`[data-arrived][data-task-id="${CSS.escape(id)}"]`)
    if (!row) {
      if (performance.now() < until) requestAnimationFrame(step)
      return
    }
    if (!whollyHidden(row)) return
    revealRow(row)
    const grown = (e: AnimationEvent) => {
      if (e.animationName !== 'row-arrive') return
      row.removeEventListener('animationend', grown)
      if (row.isConnected) revealRow(row)
    }
    row.addEventListener('animationend', grown)
  }
  requestAnimationFrame(step)
}
