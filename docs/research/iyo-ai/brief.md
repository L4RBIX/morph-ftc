# Reference study: iyo.ai (primary) and lightweight.info (secondary)

Captured with Chrome at 1440x900 and 390x844 in December 2026. Reference screenshots stay out of this
repository because the images belong to their owners. Measurements and observations are ours.

## Measured on iyo.ai/iyo-one, 1440x900

| Item | Value |
|---|---|
| Product headline | 115.2 px, tight tracking, one line, about 27% from the top |
| Panel headline | 26.6 to 46 px, two lines, second line lighter until scrolled |
| Notes and labels | 10 to 13 px |
| Side margins | 48 px |
| Section height | 900 px, one idea per screen |
| Navigation | one compact centred bar, about 376 px wide, with a single filled action |
| Grounds | #101010, white, #dde3e4, #dddee3 |
| Smooth scroll | Lenis, lerp 0.125 |
| Text reveal | per-word opacity from about 0.2 to 1, tied to scroll |

Section order: loader, name over a rising object, statement with three expandable features, exploded view while
scrolling, full-bleed photo, three light panels with one object each, dark chooser, photo, spec table with a
dimensioned drawing, FAQ, film, closing photo, dark footer.

## Measured on lightweight.info

Black object on pale studio ground, "+" registration marks, a chapter rail on the left edge with a progress line,
a 4500 px pinned 3D story, a loader that is only a thin line.

## Local reconstruction

`/reference` (development only) rebuilds the iyO structure with the shared kit: `Fill`, `SmoothScroll`,
`useScrollProgress`, `Studio`. All objects are drawn in code, all text is ours.

Matched: section order and height, margins, headline position and size, two-tone fill, scroll-driven explode, light and
dark flips, corner-parked text, chooser, spec table, FAQ rows.
Deliberately not rebuilt: photographs, film, commerce, their typeface (Magnetik, commercial), the ring pattern and the logo.

## What MORPH keeps and what it drops

Keeps: huge object with small text in the corners, two-tone headlines, exploded view driven by scroll, ground flips,
chapter rail, line loader. Drops: pill buttons, frosted cards, lifestyle photos. Adds: the brass scrub line, one control
that takes the robot apart, scrubs mechanisms and keeps Compare in step.
