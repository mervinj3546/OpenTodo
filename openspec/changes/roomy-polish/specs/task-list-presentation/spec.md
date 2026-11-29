## ADDED Requirements

### Requirement: New task arrival
A task the user adds on this device from a capture surface (quick add, the phone's add sheet, the command palette, a pasted list, the calendar's add dialog or a task's subtasks) SHALL be written as an ordinary operation at once, applied locally first, and the write SHALL never wait for any motion. Its row SHALL then arrive within the moment duration, in every density: the row grows from no height to its own while the rows below move down, its content fades in, and a brief accent tint fades out within the emphasis duration. When the arriving row is wholly outside the visible part of its list, the list SHALL scroll just enough to show the first arriving row, without moving focus from where the user is typing. Several tasks added in one action SHALL each arrive, and only the first SHALL be scrolled to. Under reduced motion the row SHALL only fade in, within 120 ms, and the rows below SHALL take their places at once; under the no-motion attribute the row SHALL appear at once. A task created by sync from another device, by the assistant, by a rule or by a template SHALL appear without the arrival. An arriving row SHALL take input at once: it can be completed, opened, selected or dragged during the sequence. Because the write happens before the motion, the task SHALL exist offline and converge on the user's other devices like any other new task.

#### Scenario: Adding from the phone's add sheet
- **WHEN** the user adds "Buy milk" to Groceries from the add sheet on a phone
- **THEN** the "Buy milk" card grows into the list, the cards below slide down, the card's tint fades, and the sheet keeps its focus for the next entry

#### Scenario: The new task lands off screen
- **WHEN** the user adds a task from the quick add at the top of a long list and the task is placed at the bottom
- **THEN** the list scrolls just enough to show the new row, and the quick add field keeps focus

#### Scenario: A pasted list
- **WHEN** the user pastes five lines into quick add and accepts one task per line
- **THEN** all five rows arrive together, and the list scrolls only to the first one if it is out of view

#### Scenario: Reduced motion
- **WHEN** reduced motion is requested and the user adds a task
- **THEN** the row fades in within 120 ms with no height or movement animation, and the rows below take their new places at once

#### Scenario: A task from another device
- **WHEN** a task the user added on their laptop syncs to their phone
- **THEN** the phone shows the row without the arrival sequence

#### Scenario: Offline add
- **WHEN** the device is offline and the user adds a task
- **THEN** the task is in the local database before the arrival plays, is queued for sync, and appears on the user's other devices after sync without the arrival

#### Scenario: Completing an arriving task
- **WHEN** the user taps the check of a task 100 ms into its arrival
- **THEN** the arrival stops and the completion sequence plays

### Requirement: Ready-to-drag mark on a phone
On the phone screens, in every density, once a task row's long press has been held long enough to drag it, the row SHALL show that it is ready: its completion circle SHALL be replaced by a grip mark in the accent colour, and the row SHALL lift clearly above the list, larger than the rise towards the dragged look that precedes it, with a pronounced shadow. The grip mark SHALL stay while the row is being dragged and SHALL turn back into the circle when the press ends without a drag, when the drag ends or when the drag is cancelled. Under reduced motion the row SHALL NOT change size; the grip mark and the shadow SHALL still show. The mark is presentation only: the completion circle's action, its accessible name and the task's data are unchanged.

#### Scenario: Holding a grocery item
- **WHEN** the user holds "Oranges" in the Costco list on their phone
- **THEN** after the hold time the circle becomes a grip mark in the accent colour and the card lifts with a shadow, before the finger moves

#### Scenario: Letting go without moving
- **WHEN** the user holds a row until it shows the grip mark and lifts the finger without moving
- **THEN** the row settles back and shows its completion circle again, and the task is not completed

#### Scenario: Reduced motion
- **WHEN** reduced motion is requested and the user holds a row until it is ready to drag
- **THEN** the grip mark and the shadow show and the row does not grow

### Requirement: Dragging can be kept from nesting tasks
Each user SHALL have an account preference, **Allow tasks to be children of other tasks**, on by default, offered as a switch in the display panel of every list that can nest tasks (a project's list and the Inbox), on the phone and on a computer alike. It SHALL be stored and synced like the other appearance preferences: editable offline, applied at once on the editing device, and converging on the user's other devices by last-writer-wins. A client that does not know it SHALL leave it unchanged. While it is off, dropping a dragged task SHALL never make it a subtask of a task it was not already under: a drop over a row SHALL place the task before or after that row and never inside it, moving the pointer sideways SHALL NOT change the level of the drop line, and a drop that would land under a different parent SHALL land at the top level of the list beside that parent instead. A subtask dragged among its own siblings SHALL keep its parent. The switch SHALL NOT affect making a subtask on purpose (indenting with the keyboard, the row menu, or adding a subtask in the task's page), nor existing subtasks.

#### Scenario: Reordering a grocery list with nesting off
- **WHEN** the user has turned the switch off and drags "Oranges" onto the middle of "Onions"
- **THEN** "Oranges" lands just before or after "Onions" at the top level, and neither task becomes a subtask

#### Scenario: One switch on every device
- **WHEN** the user turns the switch off in the Costco list's display panel on their phone while offline
- **THEN** dragging in every list on the phone stops nesting at once, and the user's laptop follows after sync

#### Scenario: Default
- **WHEN** a user who has never changed the switch drags a task onto the middle of another
- **THEN** the task becomes its subtask, as before

#### Scenario: Indenting on purpose
- **WHEN** the switch is off and the user indents a task under the one above it with the keyboard
- **THEN** the task becomes a subtask
