// Allow tasks to be children of other tasks (roomy-polish D9): on unless the account says "off".
import { beforeEach, describe, expect, it } from 'vitest'
import { db, useDatabase } from './db'
import { resetDeviceId } from './ops'
import { allowsDragNest, setDragNest } from './dragNest'

let n = 0
beforeEach(() => {
  useDatabase(`dragnest-${Date.now()}-${n++}`)
  resetDeviceId()
})

describe('drag nesting preference', () => {
  it('allows by default and for unknown values, forbids on "off"', () => {
    expect(allowsDragNest(undefined)).toBe(true)
    expect(allowsDragNest({})).toBe(true)
    expect(allowsDragNest({ drag_nest: 'later-value' })).toBe(true)
    expect(allowsDragNest({ drag_nest: 'off' })).toBe(false)
  })

  it('the switch writes one user_prefs op', async () => {
    await setDragNest(false)
    expect(allowsDragNest(await db.userPrefs.get('me'))).toBe(false)
    await setDragNest(true)
    expect(allowsDragNest(await db.userPrefs.get('me'))).toBe(true)
    const queued = (await db.outbox.toArray()).map(({ entity, field, value }) => ({ entity, field, value }))
    expect(queued.at(-1)).toEqual({ entity: 'user_prefs', field: 'drag_nest', value: '' })
  })
})
