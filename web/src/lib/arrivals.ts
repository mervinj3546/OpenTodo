// New task arrival (OpenSpec change roomy-polish, design D2; task-list-presentation
// "New task arrival"): the tasks the user just added on this device, reported by the
// add paths of pasteTasks.ts. app/motion.ts listens and plays the arrival; lib/ does
// not import from app/, so the report goes through this signal.
import { resettable } from './moduleState'
import { createSignal } from './store'

let last: readonly string[] = []
const signal = createSignal()
resettable('arrivals', () => { last = [] })

/** Reports tasks the user is adding now, before their write: their rows arrive. */
export function noteArrived(ids: readonly string[]): void {
  if (ids.length === 0) return
  last = ids
  signal.notify()
}

/** Calls `fn` with the ids of every add reported from now on; returns the unsubscribe. */
export function onArrived(fn: (ids: readonly string[]) => void): () => void {
  return signal.subscribe(() => fn(last))
}
