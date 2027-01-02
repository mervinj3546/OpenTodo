# What our build adds

The checklist for a rebuild: everything `custom` changes on top of upstream, where it lives, and what to check that it still works after moving to a newer OpenTodo. [UPGRADE.md](UPGRADE.md) covers the steps; this file covers what has to come through them.

Update this file whenever a customization is added, changed, dropped or merged upstream.

## UI customizations

### Roomy density (OpenSpec change `roomy-density`)

Settings → Appearance → Density offers **Compact · Comfortable · Roomy**. Roomy is a To Do–style card look, mostly for the iPhone. It is stored in the existing `density` pref as the additive value `roomy`. An official image reads it as Comfortable.

| Piece | What it does | Where |
| --- | --- | --- |
| The setting | The third value, in control order compact, comfortable, roomy | `web/src/lib/appearance.ts` (`DENSITIES`), `web/src/app/AppearanceSection.tsx` (`DENSITY_LABEL`), `web/src/lib/settingsCopy.ts` (description), `internal/sync/ops.go` + `web/src/generated/opSchema.ts` (comment only) |
| Wording | "Roomy" and the description "Compact tightens rows and the sidebar; Roomy draws each task as a larger card." in every locale. Japanese uses 広め, since ゆったり is already Comfortable; Czech (added upstream in 1.21) uses Prostorné; Swedish (1.22) uses Rymlig, since Luftig is already Comfortable; Catalan (1.26) uses Espaiós, Danish (1.26) Rummelig, Traditional Chinese 寬鬆; Ukrainian (1.33) Просторо | `web/src/locales/*.json`, `messages.json` |
| Desktop / tablet rows (D1, D2, D4) | Each `.row-pad` task row is a card: raised tone, surface radius, 4 px gap, 48 px tall, title +2 px, 24 px check. On touch the grip is hidden. A list with no subtasks drops the fold arrow's empty slot | `web/src/index.css`, the blocks commented `roomy-density` (search `data-density="roomy"`) |
| **Phone rows (D7)** | 1.11's phone screens draw rows with `PhoneRow` (`[data-phone-row]`), not `.row-pad`, and a list's rows share one card with hairlines. Under Roomy each phone row is its own card (`--radius-phone-card`, 4 px gap, no hairline, title at least 17 px). From 1.15 the phone's Trash, Month, Week agenda and Plan lists use `[data-phone-rows]` too, so they get the same cards | `web/src/index.css`, the block "Roomy on the phone screens" after the other Roomy rules |
| Sidebar (D6) | A top-level project reads as a heading (title +2 px, weight 600, default text tone). Sub-projects are at least 16 px | `web/src/index.css`, `li[role="treeitem"][aria-level=…]` rules |
| Tests | Stylesheet and behaviour assertions | `web/src/app/density.test.tsx` |
| Workbench | `Screens/Phone/Shopping list, roomy` | `web/src/app/phone.stories.tsx` |

| **Card finish (roomy-polish D6, D7)** | A 1 px edge from the text colour (`--roomy-edge`, `--row-ring`): a faint lift in light, a top highlight in dark, the high-contrast border under high contrast. 8 px between cards. On touch the card dips to 98.5 % on `data-touch-press` (the `scale` property, so it composes with the hold's rise) | `web/src/index.css`, the block "The roomy card's finish" after the phone rules |

Dropped: **D5, a large project title on a phone.** From 1.11 upstream's phone screens show it in every density.

**Native screens (1.20+; on by default in the apps from 1.24).** The iPhone app draws Today, lists and quick add natively instead of with the web app, unless Native screens is turned off in Settings → Appearance. Roomy is web CSS, so those native screens never show cards: keep Native screens off to see Roomy. `web/src/app/ShellChannelHost.tsx` (comment `Fork: native screens`) sends Roomy to them as Comfortable, since their theme type only knows compact and comfortable.

**Fragile after an upgrade:** Roomy is pure CSS keyed on upstream's markup (`data-touch-press`, `.row-pad`, `[data-row-title]`, `[data-check-mark]`, `[data-row-open]`, `[data-row-grip]`, `[data-leading-slot]`, `[data-phone-row]`, `[data-phone-rows]`, `[data-sidebar-item]`). A rebase can merge cleanly while the look silently stops applying, which is what happened at 1.11. After each upgrade:

```sh
grep -rn 'row-pad\|data-phone-row' web/src --include=*.tsx | grep -v test   # the selectors still exist on the rows the phone shows
grep -n 'roomy' web/src/index.css                                         # our rules come AFTER upstream's rules for the same elements
```

Then look at a list on the phone with Roomy on: separate rounded cards with gaps, no hairlines.

### New task arrival (OpenSpec change `roomy-polish`)

Any density. A task you add (quick add, the add sheet, the palette, paste, share capture, the calendar dialog, subtasks) grows into the list, then its accent tint fades. The list scrolls to it if it's off screen, and focus stays in the field. Reduced motion: a 120 ms fade. Tasks from sync, the assistant, rules and templates just appear. **Upstream candidate**: nothing in it is Roomy-specific.

| Piece | Where |
| --- | --- |
| The report: `addTasksUndoable` / `addTaskUndoable` call `noteArrived(ids)` before the write; `arrivals.ts` registers a `resettable()` (upstream's `moduleState.test.ts` ceiling) | `web/src/lib/arrivals.ts`, `web/src/lib/pasteTasks.ts` |
| The `arrived` departure, its timing and the reveal | `web/src/app/motion.ts` (`markArrived`), `web/src/app/task-list/arrivalReveal.ts` |
| `data-arrived` on the row | `web/src/app/TaskRow.tsx`, `web/src/phone/screens/PhoneTaskRow.tsx`, `rowMotion()` in `web/src/app/task-list/TaskListRow.tsx` |
| The motion | `web/src/index.css`, "New task arrival" (`row-arrive`, `row-arrive-tint`) |
| Tests and workbench | `motion.test.ts`, `arrivalReveal.test.ts`, `pasteTasks.test.ts`, `taskRow.test.tsx`; `Foundations/Motion/New task` and `New task on a roomy card` |

**Ready to drag on a phone (roomy-polish D8).** Once the 350 ms hold arms (`data-touch-hold`), the phone row's circle turns into an accent grip (`[data-hold-grip]` in `PhoneRow.tsx`) and the row lifts to 1.03 with `--shadow-3` and an accent ring. The grip stays through the drag. Any density. Test: `web/src/phone/components/phoneRowHold.test.tsx`.

**Allow tasks to be children of other tasks (roomy-polish D9).** A switch in the display panel of a project's list and the Inbox, stored as the additive account pref `drag_nest` (`""` on, `"off"` off; an official image ignores it). Off, a drag never nests: no inside zone, no sideways depth, and a drop under another parent lands beside its top-level ancestor (`flatDrop` in `web/src/app/listDrop.ts`, gated by `DragSource.nest` in `useListDrag.ts`). Files: `web/src/lib/dragNest.ts`, `DisplayOptionsBody.tsx` (`data-display-nesting`), `useListDisplay.tsx` (reads the pref and offers the switch; from 1.24 it lives there so `useListModel` stays within its 250-line limit). Tests: `dragNest.test.ts`, `listDrop.test.ts`, `views/displayNesting.test.tsx`. Not the same as upstream's Nest subtasks (1.26), which only changes how a list is shown. The native lists' drags (`web/src/lib/listReorder.ts`, 1.25.2) never nest, so they need no gate. Fragile: a new drop path in `useListDrag.ts` that skips the `nest` check would nest again.

**Upstream's own new-task tint (1.35, `data-just-added`).** After an add from a list's quick add or a section's add row, upstream tints the new row for about 1.6 s and shows a "Task added" toast with Undo (`web/src/app/task-list/announceAdded.ts`). It runs along with our arrival motion. A roomy card fades from that tint back to its own fill: `web/src/index.css`, `roomy-just-added` (comment `Fork: a roomy card fades`), which must stay after upstream's `[data-just-added="out"]`.

**Fragile after an upgrade:** it reuses upstream's departure store (`Departure`, `setDeparture`) and the add funnel in `pasteTasks.ts`. If upstream adds another add path that skips `pasteTasks.ts`, that path won't animate. Check: `grep -n noteArrived web/src/lib/pasteTasks.ts` (two calls), then add a task on the phone and watch it grow in.

### Photo viewer in the phone apps (OpenSpec change `attachment-viewer`)

In the iOS/Android shell, an image attachment opens in the app's own full-screen viewer instead of downloading (on iOS that ended on "Frame load interrupted"). Save goes through the share sheet (`navigator.share`, offering Save Image). In a shell an image's Download and its thumbnail open the viewer. Other files, links and browsers behave as upstream.

Files: `web/src/app/task-detail/ImageViewer.tsx`, `AttachmentsRow.tsx`, `web/src/lib/attachmentOpen.ts`, with tests `attachmentsRow.test.tsx` and `attachmentOpen.test.ts`. Upstream's #1823 (Quick Look) and #1824 cover nearby ground. Ours stays ahead of the Quick Look path. If upstream's version ever covers images in the shell, drop ours. The upstream PR was never opened.

### No inline row expand; centred roomy cards (fork only, no OpenSpec change)

| Piece | What it does | Where |
| --- | --- | --- |
| No row expand | Upstream's row-expand (disclosure chevron, Show details, → / ←) is off: `canExpand` is `false`, so a tap opens the task. The phone's "Expand subtasks" fold stays | `web/src/app/TaskRow.tsx` (comment `Fork: rows never expand in place`) |
| Centred cards | Under Roomy the check and title sit mid-card, the same space above and below (overrides the check's `self-start` and the phone-width top margins) | `web/src/index.css`, the rules commented `Fork: the check and the title sit in the middle` and `Fork: centred` |
| Tests | Upstream's expand tests are skipped (`describe.skip` / `it.skip`, comment `Fork:`) | `web/src/app/task-list/rowExpand.test.tsx`, `rowEditAction.test.tsx` |

**After an upgrade:** `grep -n 'canExpand' web/src/app/TaskRow.tsx` still shows `false`; if upstream adds new expand tests they will fail and need the same skip. In Roomy, measure that a card's check has equal space above and below.

### Themes (not in git)

Clear Sky Light / Dark are server themes in `local/themes/`, pushed with `local/themes/push.sh`. They live in the database, so a rebuild doesn't touch them.

## Fork plumbing

- Weekly auto-upgrade: `~/bin/opentodo-upgrade` (not in git) runs Fridays 8 PM PT from cron and follows `fork/auto-upgrade.md`. It deploys if clean, otherwise builds and emails for approval (`opentodo-upgrade approve`).
- `fork/build.sh`: builds `opentodo:<version>-custom.<our commit>` from a clean tree.
- `fork/DEPLOY.md`, `fork/UPGRADE.md`, this file.

## Merged upstream (no longer carried)

- quiet-unread (#1827), reusable-no-progress (#1840), reusable-completed (#1846), dash-ranges (#1843). All in 1.8–1.11.
- A one-line switch label centred on the switch on a phone: upstream's phone-ease D5 (1.15, `pointer-coarse:items-center` in `web/src/ui/Switch.tsx`) does the same, so our commit was dropped at 1.16.
