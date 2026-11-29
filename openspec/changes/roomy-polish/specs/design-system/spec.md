## MODIFIED Requirements

### Requirement: Motion sequences in the workbench
The workbench SHALL have a Foundations motion story set showing the completion sequence on a row and on a card, the repeating-task completion, a new task arriving in a list and on a roomy card, a list reflow and each overlay entrance, each playable with a control, in both themes. An automated check in the interface check SHALL open these stories with reduced motion emulated and fail if any running animation changes `transform`, `height`, `width` or `translate`, and SHALL open them with the no-motion attribute and fail if any animation runs at all.

#### Scenario: A movement sneaks past reduced motion
- **WHEN** a contributor adds a 200 ms slide to a toast without a reduced-motion rule and runs the interface check
- **THEN** the check fails naming the story and the animated property

#### Scenario: Stories render in both themes
- **WHEN** the motion stories are opened in light and in dark
- **THEN** every sequence plays and the accessibility gate passes on each story
