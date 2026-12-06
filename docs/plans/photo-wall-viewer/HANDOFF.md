---
type: Handoff
title: "Photo wall viewer handoff"
description: "Portrait mobile Safari page that places camera-roll photos on a wall in the live camera view. Photos stay on the phone."
status: stable
generated: { by: "agent", at: "2026-12-06T10:47:00-05:00" }
---

# Photo wall viewer - Handoff

**Goal:** Public GitHub Pages site for portrait mobile Safari. The live camera is the view. Photos sit on an invisible wall and never leave the phone.

**Current phase:** Phase 4 - Wall, hold, and drop - awaiting phone check
**Next action:** Do not recreate the wall files. If the latest deploy.yml run did not succeed, stop and do not ask for UAT. Poll the live URL until the body contains that run's headSha. When it matches, ask Daniel to run the Phase 4 UAT and stop. Do not negate gamma or change the yaw formula unless that axis check fails. Do not start Phase 5.

**Hard invariants:** Photos never leave the phone. v1 is portrait only, one view, no Siri or voice, no LiDAR, and no paid tracker.

**Required reading (this phase):**

- docs/plans/photo-wall-viewer/lessons.md - bitmap flip, and compass math is still a phone test
- docs/plans/photo-wall-viewer/phases.md - Phase 4 scope, tests, and UAT
- docs/plans/photo-wall-viewer/tech-brief.md - invisible plane, hold, and who may import three
- docs/plans/photo-wall-viewer/product-brief.md - Set the wall, and move by holding
- docs/plans/photo-wall-viewer/process.md - read before committing; one PR per phase

**Index (load on demand):**

- product-brief.md - locked v1 behavior
- tech-brief.md - architecture, constants, schema
- phases.md - phases, tests, and UAT gates
- process.md - how we work
- log.md - dated history
- lessons.md - curated toolkit

**Open decisions:** Snap distance starts at 0.12 m and is accepted only in Phase 8. During Phase 4, gamma sign and yaw sign may each be corrected once if the phone check fails. No other product fork is open.
**Last updated:** 6 Dec 2026 by agent
