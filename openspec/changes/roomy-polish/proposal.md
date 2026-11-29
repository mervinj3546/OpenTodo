## Why

Roomy cards look calm but feel static. A task added from quick add appears in the list with no motion, often out of view, while completing, rolling forward and restoring a task all animate. In dark themes the cards are separated only by a small step in fill, so the stack reads as one soft block. Pressing a card gives no feedback on the card itself.

## What Changes

- A task the user adds from any capture surface (quick add, the phone's add sheet, the palette, a pasted list, the calendar's add dialog, subtasks) **arrives** in the list: its row grows in from nothing while the rows below move down and fades in, then a brief accent tint fades away. If the new row is off screen, the list scrolls just enough to show it, without moving focus. This applies in every density. Reduced motion gives only an opacity fade; under no motion the row appears at once.
- Under Roomy each card gets a **fine edge**: a 1 px ring drawn from the text colour at low strength. In a light theme it also gets a faint shadow, and in a dark theme a faint top highlight instead. The gap between cards grows from 4 px to 8 px. The ring follows any theme, Clear Sky included, without a new theme key.
- Under Roomy on a touch screen a card **gives under the finger**: it scales to 98.5 % while pressed and springs back on release. There's no scale under reduced or no motion.
- On a phone, a held row shows a grip in place of its circle and lifts clearly once it's ready to drag.
- A new account switch, **Allow tasks to be children of other tasks** (on by default), in the display panel of a project's list and the Inbox. Off, dragging only reorders and never makes a subtask.
- The workbench motion stories gain the arrival sequence.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `task-list-presentation`: new requirements "New task arrival", "Ready-to-drag mark on a phone" and "Dragging can be kept from nesting tasks".
- `appearance-preferences`: a new requirement, "Roomy card finish" (edge, gap, press). It's added beside the Density preference so it doesn't collide with the in-flight `roomy-density` delta of that requirement.
- `design-system`: "Motion sequences in the workbench" also lists the arrival sequence.

## Impact

- `web/src/app/motion.ts` (an `arrived` departure kind), `web/src/lib/pasteTasks.ts` (reports the ids it created), a new `web/src/lib/arrivals.ts` signal, `web/src/app/task-list/TaskListRow.tsx`, `web/src/app/TaskRow.tsx`, `web/src/phone/screens/PhoneTaskRow.tsx`, `web/src/index.css`, `web/src/ui/foundations/Motion.stories.tsx`.
- One additive `user_prefs` op field, `drag_nest` (`internal/sync/ops.go`, the generated `web/src/generated/opSchema.ts`), read by `web/src/lib/dragNest.ts` and `useListDrag.ts`. No server logic, dependency or environment change. Bundle impact is a few hundred bytes.
- Fork bookkeeping: `fork/FEATURES.md` gains the arrival animation and the Roomy finish. The arrival is density-independent, so it's a candidate to offer upstream.

## Out of scope

- Arrival motion for tasks created by sync from another device, by the assistant, by rules or by templates. Only the user's own adds on this device animate.
- Board cards, the Roomy sizes themselves (roomy-density), and the quick-add sheet's chip heights.

## Roadmap

Not a roadmap item. It refines the shipped completion feedback and the fork's Roomy density.
