## ADDED Requirements

### Requirement: Roomy card finish
Under the `roomy` density each task card in a list, on the phone screens and with a fine pointer alike, SHALL have a 1 px edge drawn from the theme's text colour at low strength, so the edge is lighter than the card in a dark theme and darker in a light theme, for every theme, the user's own themes included, without a theme setting. In a light theme the card SHALL also carry a faint shadow; in a dark theme it SHALL carry a faint highlight along its top edge instead of a shadow. The gap between roomy cards SHALL be 8 px. On a touch screen a roomy card SHALL dip slightly (to no less than 98 %) as soon as it is pressed and come back to full size before the long-press rise begins, so a quick tap reads as a press and a held press goes on into the rise towards the dragged look (task-list-presentation); a release or a scroll SHALL end the dip. Under reduced motion and under the no-motion attribute the card SHALL NOT dip, and a card that is departing or lifted for a drag SHALL NOT dip. Under high contrast the edge SHALL use the high-contrast border colour at full strength, and the card SHALL NOT carry the shadow or the highlight. The hover, selected, ticked and current-row states SHALL remain visible over the finish. The finish is presentation only and writes nothing.

#### Scenario: Roomy in a dark theme
- **WHEN** a user with Roomy and the Clear Sky Dark theme opens a list on their phone
- **THEN** each card shows a fine edge lighter than its fill and a faint top highlight, with 8 px between cards and no shadow

#### Scenario: Roomy in a light theme
- **WHEN** the same user switches to a light theme
- **THEN** each card shows a fine edge darker than its fill and a faint shadow

#### Scenario: Pressing a card
- **WHEN** the user taps a roomy card on a phone
- **THEN** the card dips slightly under the finger and is back at full size when the task opens

#### Scenario: Holding a card
- **WHEN** the user keeps pressing a roomy card to drag it
- **THEN** the card dips, comes back up, and rises towards its dragged look as every row does before a drag

#### Scenario: Pressing with reduced motion
- **WHEN** reduced motion is requested and the user presses a roomy card
- **THEN** the card does not dip and the existing pressed colour still shows

#### Scenario: Other densities
- **WHEN** a user with Comfortable opens the same list
- **THEN** rows show no edge, shadow, highlight or press scale and keep their existing gap
