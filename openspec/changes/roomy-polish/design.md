## Context

Row motion lives in `web/src/app/motion.ts`. A per-task *departure* (`leave` | `restored`) is held for a timed span. `useDeparture(id)` redraws only that task's rows, `rowMotion()` in `TaskListRow.tsx` turns it into a `RowMotion`, and `TaskRow` / `PhoneTaskRow` set `data-departing`, `data-rolled` and `data-restored`, which `index.css` animates (`row-collapse`, `row-rolled`, `row-fade-in`). Every user-initiated add on this device goes through `addTasksUndoable` / `addTaskUndoable` in `web/src/lib/pasteTasks.ts`: quick add, the add sheet, the palette, paste, share capture, the calendar dialog and subtasks. `lib/` doesn't import from `app/`.

Roomy is pure CSS keyed on `:root[data-density="roomy"]` over `.row-pad` (desktop and tablet rows) and `[data-phone-row]` (phone screens). See roomy-density D1 and D7.

## Goals / Non-Goals

**Goals:** reuse the departure machinery and the motion tokens, add no library, keep the write ahead of the motion, and keep Roomy CSS-only.

**Non-Goals:** changing the view-transition list reflow (task-list-presentation "List reflow"), and theme-format keys.

## Decisions

### D1. `arrived` is a third departure kind

`Departure` becomes `'leave' | 'restored' | 'arrived'`. A new `markArrived(ids)` sets `arrived` for `momentMs()`, or for `RESTORE_MS` (120 ms) under reduced motion, and does nothing under no motion. These are the same guards `markCompleted` uses. `rowMotion()` returns `'arrived'`. `TaskRow` and `PhoneTaskRow` set `data-arrived`. A completion during arrival replaces the departure with `leave`, so the completion wins with no extra code.

Rejected: a new store or a `justAdded` prop threaded through lists. The departure store already gives per-row redraws and timed expiry.

### D2. The lib-to-app bridge is a signal

`lib/arrivals.ts` exports `noteArrived(ids)` and `onArrived(fn)` (built on `createSignal`). `addTasksUndoable` and `addTaskUndoable` call `noteArrived(ids)` once the ids are planned and before `applyBatch`, so a row is first drawn already arriving rather than drawn full-size and then animated. A refused batch leaves only a departure on ids that never render, which expires. `app/motion.ts` subscribes once at module load and calls `markArrived`. Every capture surface gets the arrival for free, and creations outside these two functions don't animate: sync, the assistant, rules and templates call `createTask` or apply ops directly. That matches the spec.

Rejected: calling `markArrived` in each caller (seven call sites, easy to miss one), and importing `app/motion` from `lib` (breaks the layering).

### D3. The motion

```css
@keyframes row-arrive { from { block-size: 0; padding-block: 0; margin-block: 0; opacity: 0; } }
@keyframes row-arrive-tint {
  from { box-shadow: inset 0 0 0 100vmax var(--ot-accent-soft), var(--row-ring, 0 0 #0000); }
  to   { box-shadow: inset 0 0 0 100vmax transparent,          var(--row-ring, 0 0 #0000); } }
[data-arrived] { overflow: hidden; interpolate-size: allow-keywords;
  animation: row-arrive var(--duration-moment) var(--ease-spring) both,
             row-arrive-tint var(--duration-emphasis) var(--ease-calm) var(--duration-moment) both; }
@media (prefers-reduced-motion: reduce) { [data-arrived] { animation: row-fade-in var(--duration-ui) var(--ease-calm) both !important; } }
```

The grow-in mirrors `row-collapse`, which already relies on `interpolate-size`. A browser without it shows the row at full height with the fade, which is acceptable. The tint isn't `row-rolled`: that animates `background-color` to transparent, and a phone row paints its own surface, so the background would show through mid-fade. An inset box-shadow paints over the row's fill and under its content, and respects the radius. `--row-ring` (set by the Roomy finish, D6) carries the card's edge through the tint, so the edge doesn't blink off. The departure lasts the moment plus the emphasis, so the attribute holds until the tint ends. The no-motion attribute never marks the row.

### D4. Reveal

`markArrived` hands the first id of the add to `revealArrival` (`app/task-list/arrivalReveal.ts`). It looks for `[data-arrived][data-task-id=…]` each frame for up to the arrival's span, because the write lands a few frames after the add. When the row is wholly outside its scroller's visible box (below the bottom, or above what's pinned at the top), it calls `revealRow` at once, so the scroll starts with the growth, and again on the row's `row-arrive` animationend, once the row has its height. `revealRow` scrolls only the list's scroller and never calls `focus()`, so the field keeps the caret. Doing this once in motion rather than in `TaskRow` and `PhoneTaskRow` keeps both rows unchanged apart from the attribute.

### D5. Interplay with list reflow

Adds don't run inside `withListTransition` today. Its callers are completion, trash, move, reschedule and park in `app/undoable.ts`, plus drag and bulk actions, so the arrival is the only motion an add plays, and there is no double fade. The arrival must stay a per-row CSS animation and must not be wrapped in `withListTransition`. Rows below move because the new row grows, which needs no view transition.

### D6. The Roomy finish

```css
:root[data-density="roomy"] { --roomy-edge: color-mix(in oklch, var(--ot-text) 9%, transparent); }
:root[data-density="roomy"][data-theme="dark"] { --roomy-edge: color-mix(in oklch, var(--ot-text) 12%, transparent); }
:root[data-density="roomy"] :is(.row-pad, [data-phone-row]) { margin-block-end: 0.5rem;
  box-shadow: 0 0 0 1px var(--roomy-edge), 0 1px 3px rgb(15 23 42 / 0.06); }
:root[data-density="roomy"][data-theme="dark"] :is(.row-pad, [data-phone-row]) {
  box-shadow: 0 0 0 1px var(--roomy-edge), inset 0 1px 0 color-mix(in oklch, var(--ot-text) 7%, transparent); }
:root[data-contrast="high"][data-density="roomy"] :is(.row-pad, [data-phone-row]) { box-shadow: 0 0 0 1px var(--ot-border); }
```

The edge is derived from `--ot-text`, not `--ot-border-soft`. The built-in dark palette's border-soft (L 0.255) is *darker* than its surface, while Clear Sky Dark's (L 0.326) is lighter, so a border token gives an edge in one theme and a groove in the other. Text at a low alpha is always the contrasting direction. The strengths were tuned on Clear Sky Dark in the workbench: at 7 % the ring measured within 2 levels of the fill and was invisible, while at 12 % it reads as an edge without becoming a border. The ring is a `box-shadow`, not a `border`, so it adds no layout, keeps the 56 px rows exact and isn't clipped by the row's `overflow: clip`. `aria-current`'s inset accent bar is also a `box-shadow` on `[data-phone-row]`, so the Roomy rule lists it again for the current row: `[aria-current="true"]` gets the ring plus `inset 3px 0 0 var(--ot-accent)`, mirrored in RTL.

The gap goes from 4 px to 8 px. `.row-pad`'s 0.25 rem bottom margin in the existing roomy block becomes 0.5 rem, and the D7 phone rule changes the same way.

### D7. Press

```css
@keyframes roomy-press { 0% { scale: 1; } 20% { scale: 0.985; } 45% { scale: 0.985; } 100% { scale: 1; } }
@media (pointer: coarse) and (prefers-reduced-motion: no-preference) {
  :root[data-density="roomy"]:not([data-motion="none"]) :is(.row-pad, [data-phone-row])[data-touch-press]:not([data-departing], [data-dragging]) {
    animation: roomy-press 330ms var(--ease-calm) both; } }
```

This was found during apply. A touch row already carries `data-touch-press` (lib/dnd, set from the touch until the hold ends, cleared by a scroll), and task-list-presentation requires a held row to rise towards its dragged look: `transform: scale(1.01)` after a 150 ms delay. A `:active { transform: scale(.985) }` would fight that rule. So the dip keys on `data-touch-press` and animates the separate `scale` property. It goes down in about 65 ms, holds, and is back at 1 by about 330 ms, as the 1.01 transform rises, and the two compose. A tap reads as a press, and a hold dips and then rises into the same lift as before, which still settles back through its own transition. A scroll clears the attribute, so scrolling a list doesn't dip cards. Releasing mid-dip snaps the 1.5 % back in one frame, because an animation can't be transitioned out of. That's well inside the interface duration and reads as the release. A swipe translates the row's children (`movable(row)`), not the row, so it composes too.

### D8. Ready to drag on a phone

This came from use on the iOS app. The hold arms at 350 ms (`TOUCH_HOLD_MS`) and sets `data-touch-hold` on the row (`useListDrag`'s `onHoldChange`, `rowHold.ts`), but the only sign was an 8 % accent tint after the 1.01 rise. People held for seconds because they couldn't tell the row was ready. `PhoneRow` draws a hidden `[data-hold-grip]` (the `grip-vertical` icon) beside `[data-check-mark]` inside the check button. The stylesheet swaps them while the row is `[data-touch-hold]` or `[data-dragging]`, so React doesn't redraw on the hold, and the hold stays the DOM attribute lib/dnd already sets. An armed row lifts to `scale(1.03)` with `--shadow-3` and an accent ring over the 1.01 rise, using the spring over the emphasis duration. Under reduced motion only the shadow, the ring and the grip show. It's in every density, because the phone row is the same in all of them. Only the phone row is changed: the desktop and tablet `TaskRow` keeps its own grip handle, and its function is at the lint's length limit.

Rejected: a CSS mask of the grip glyph on the circle (a second copy of the icon's path in the stylesheet), and React state for the hold (a redraw of the row in the frame the hold arms).

### D9. A switch that keeps drags from nesting

A drag nests a task three ways (manual-ordering, drop-depth): the middle half of a row is an `inside` zone (`dropZone`), the drop line between rows takes a depth from the pointer's sideways movement (`pointedDepth` within `gapDepths`, up to one deeper than the row above), and a drop just after an expanded parent lands as its first child (`dropTarget`). The day lists resolve a line's depth the same way (`today.resolve` with the sideways delta).

The preference is a new additive `user_prefs` field, `drag_nest`, a string: `""` (the default) is on and `"off"` is off, the same string-flag convention as `focus_auto_start`. The Go `Schema` declares it, and the generated op schema is regenerated with `UPDATE_OP_SCHEMA=1 go test ./internal/sync -run TestGeneratedOpSchema`, run in the build's pinned `golang` image because this machine has no Go. It's an account preference, not a list display option, because one switch was asked for. A per-list field would need a field per scope kind and setting it again in every list.

With it off, `useListDrag` passes `allowInside: false` to `zoneUnder` (halves, never `inside`), skips the gap depth (no sideways levels), and passes no sideways delta to the day lists. At drop time a computed target whose parent is neither null nor the task's current parent is rewritten to the top level, before or after the target row's top-level ancestor (found through the rows' `parent` chain). This catches the "after an expanded parent" case and anything the zone rules miss. A subtask moved among its siblings keeps its parent because its own parent passes the check.

The switch sits in the display panel the way the board's Colour by does: a value outside the list's display, passed as a `nesting` prop with its own setter, shown on project and Inbox pages. Keyboard indent, the row menu and the task page don't go through the drag, so they're untouched.

Rejected: a per-list display option (asked for once for the whole account), and hiding the inside zone in CSS (the drop decision is in code).

## Interface budget

No chrome, properties, destinations, scroll regions or shortcuts are added. The arrival and the finish are presentation on existing rows.

## Data model impact

None. No op, field or schema change. Image size and runtime memory are unchanged; the CSS and JS added are well under 1 KB.

## Risks / Trade-offs

- [Pasting many lines plays many arrivals] → They run in parallel as CSS. Rows off screen are skipped by `content-visibility`, and the departure map holds at most a moment's worth of ids.
- [`interpolate-size` is missing in Safari before 26] → The row appears at full height and fades, and the rows below jump. This degradation is already accepted for `row-collapse`.
- [Upstream renames `.row-pad` / `[data-phone-row]` again] → `fork/FEATURES.md` lists these selectors under "Fragile after an upgrade". `density.test.tsx` asserts the new rules.
- [The arrival conflicts with the reduced-motion check of the interface check] → The Motion story is added with its reduced-motion variant, and `scripts/ui-check/motion.mjs` runs it (task 3.2).

## Migration Plan

CSS and client JS only. Ships with the next `fork/build.sh` image; rollback is the previous image.
