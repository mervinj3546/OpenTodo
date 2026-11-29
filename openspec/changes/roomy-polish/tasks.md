## 1. New task arrival (task-list-presentation "New task arrival")

- [x] 1.1 `web/src/lib/arrivals.ts`: `noteArrived(ids)` / `onArrived(fn)` on `createSignal`. `addTasksUndoable` and `addTaskUndoable` in `lib/pasteTasks.ts` call `noteArrived(ids)` once planned, before the write (D2) (verify: `npx vitest run src/lib/pasteTasks.test.ts` with a new case that the listener receives the created ids, and that an empty batch reports nothing)
- [x] 1.2 `app/motion.ts`: `Departure` gains `'arrived'`, `markArrived(ids)` sets it for the moment (120 ms under reduced motion, nothing under no motion) and subscribes to `onArrived` at load. A completion during arrival replaces it with `leave` (verify: `npx vitest run src/app/motion.test.ts`, new cases for the three motion modes and completion-during-arrival)
- [x] 1.3 `rowMotion()` returns `'arrived'`. `TaskRow` and `PhoneTaskRow` set `data-arrived`, and the arriving row takes input as usual (verify: `npx vitest run src/app/task-list` plus a `TaskRow` test that an added task's row carries `data-arrived` and its check still completes it)
- [x] 1.4 `index.css`: `row-arrive` keyframes and the `[data-arrived]` rule with the tint (D3), the reduced-motion fade, and the tint drawn over the row's own fill (verify: `npx vitest run src/ui/tokens` motion-token lint passes, and no duration is above the moment)
- [x] 1.5 Reveal: the first arriving row of a batch calls `revealRow` when wholly off screen, without moving focus (verify: a test in `src/app/task-list` that adding at the bottom of a long list scrolls the scroller and `document.activeElement` is still the quick add field)
- [x] 1.6 Tasks from sync and from `createTask` callers (assistant, rules, templates) don't arrive (verify: a test that `applyRemote` / `createTask` leaves no `arrived` departure)

## 2. Roomy finish (appearance-preferences "Roomy card finish")

- [x] 2.1 `index.css` Roomy block: the `--roomy-edge` ring, the light shadow, the dark top highlight, the high-contrast edge, the 8 px gap on `.row-pad` and `[data-phone-row]`, and the current row's accent bar kept alongside the ring, LTR and RTL (D6) (verify: `npx vitest run src/app/density.test.tsx` with new stylesheet assertions; `Screens/Phone/Shopping list, roomy` in the workbench in light, dark and Clear Sky Dark)
- [x] 2.2 Press dip on coarse pointers, keyed on `data-touch-press` and composing with the hold rise, excluding reduced motion, no motion, `[data-departing]` and `[data-dragging]` (D7) (verify: density.test.tsx assertions; on the phone the card dips under the finger and a hold still rises into the drag)
- [x] 2.3 Comfortable and Compact are unchanged (verify: density.test.tsx asserts no ring, shadow or scale outside Roomy; `make ui-check` visual baselines show no diff for non-Roomy stories)

## 3. Workbench and checks (design-system "Motion sequences in the workbench")

- [x] 3.1 `ui/foundations/Motion.stories.tsx`: an "Arrive" sequence on a row and on a roomy card, playable with the control, in both themes (verify: open the story in Storybook light and dark; `make ui-check` accessibility gate passes)
- [x] 3.2 The reduced-motion and no-motion checks cover the new story (verify: `node scripts/ui-check/motion.mjs` passes, and fails if the reduced-motion rule for `[data-arrived]` is removed)

## 5. Ready to drag on a phone (task-list-presentation "Ready-to-drag mark on a phone")

- [x] 5.1 `PhoneRow` draws a hidden `[data-hold-grip]` grip in the check button; `index.css` shows it in place of the circle under `[data-touch-hold]` / `[data-dragging]`, and lifts the armed row (scale 1.03, `--shadow-3`, accent ring; no scale under reduced or no motion) (D8) (verify: a `PhoneRow` test that the grip is present and the check keeps its label; density.test.tsx stylesheet assertions; the drag script on `Screens/Phone/Shopping list, roomy` shows the grip and the lift when armed, and the order still changes)
- [x] 5.2 `fork/FEATURES.md` and the changelog fragment name the ready-to-drag mark (verify: `make repo-check`)

## 6. Dragging can be kept from nesting (task-list-presentation "Dragging can be kept from nesting tasks")

- [x] 6.1 `drag_nest` in `internal/sync/ops.go` `Schema` (user_prefs, string, default `""`), regenerated `web/src/generated/opSchema.ts` and the Go golden file, and `UserPrefs.drag_nest` in `lib/types.ts` (verify: `UPDATE_OP_SCHEMA=1 go test ./internal/sync -run TestGeneratedOpSchema`, then `go test ./internal/sync`, in the `golang:1.27.4-alpine` image)
- [x] 6.2 `lib/dragNest.ts`: `allowsDragNest(prefs)` and `setDragNest(on)` (one `user_prefs` op) (verify: a vitest that the default allows, `"off"` forbids, and the setter writes one op)
- [x] 6.3 `useListDrag` with `nest: false`: no inside zone, no sideways depth, no sideways delta for day lists, and a drop under another parent lands at the top level beside it, while a subtask among its siblings keeps its parent (verify: vitest for the rewrite rule; the drag script on the phone story with the switch off drops "Oranges" on the middle of "Onions" as a sibling)
- [x] 6.4 The display panel shows **Allow tasks to be children of other tasks** on project and Inbox pages, wired to the account preference (verify: a DisplayOptionsBody test that the switch shows and calls back; `make i18n-check` with the new string in every locale)
- [x] 6.5 `fork/FEATURES.md`, the changelog fragment and the Appearance docs name the switch (verify: `make repo-check`, `make docs-check`)

## 4. Docs and fork bookkeeping

- [x] 4.1 `fork/FEATURES.md`: the arrival (any density, upstream candidate) and the Roomy finish, with the new selectors added under "Fragile after an upgrade" (verify: the file names `data-arrived`, `--roomy-edge` and `lib/arrivals.ts`)
- [x] 4.2 Changelog fragment `changelog.d/Changed/roomy-polish.md` (verify: `make news-check`)
- [ ] 4.3 `npm run build`, `npm run lint`, the affected vitest files and `npx @fission-ai/openspec@1.13.2 validate roomy-polish --strict` pass (verify: command output). This touches shared motion code, so run `npm test` in `web/` once as well
