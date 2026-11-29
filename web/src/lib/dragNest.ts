// Whether a drag may make a task a subtask of another (OpenSpec change roomy-polish,
// design D9; task-list-presentation "Dragging can be kept from nesting tasks"): one
// synced account preference, on unless it is "off"; an unknown value reads as on.
import { mutate } from './ops'
import type { UserPrefs } from './types'
import { USER_PREFS_ID } from './userPrefs'

export function allowsDragNest(prefs: Pick<UserPrefs, 'drag_nest'> | null | undefined): boolean {
  return prefs?.drag_nest !== 'off'
}

/** One user_prefs op: offline-safe, synced, last writer wins. */
export function setDragNest(on: boolean): Promise<void> {
  return mutate('user_prefs', USER_PREFS_ID, { drag_nest: on ? '' : 'off' })
}
