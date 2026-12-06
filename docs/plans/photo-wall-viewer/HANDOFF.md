---
type: Handoff
title: "Photo wall viewer handoff"
description: "Portrait mobile Safari page that places camera-roll photos on a wall in the live camera view. Photos stay on the phone."
status: stable
generated: { by: "agent", at: "2026-12-06T10:47:00-05:00" }
---

# Photo wall viewer - Handoff

**Goal:** Public GitHub Pages site for portrait mobile Safari. The live camera is the view. Photos sit on an invisible wall and never leave the phone.

**Current phase:** Phase 1 - Publish the Vite page - awaiting publish check
**Next action:** Do not recreate the Vite files. If Pages build_type is not workflow, PUT build_type=workflow; on 401, 403, or 404 stop and tell Daniel to set Settings → Pages → Source → GitHub Actions. Then take the latest deploy.yml run. If its conclusion is not success, stop and do not ask for UAT. If it succeeded, poll the live URL until the body contains that run's headSha and does not contain Jekyll. On timeout stop and do not ask for UAT. When the poll matches, ask Daniel to run the Phase 1 UAT and stop.

**Hard invariants:** Photos never leave the phone. v1 is portrait only, one view, no Siri or voice, no LiDAR, and no paid tracker.

**Required reading (this phase):**

- docs/plans/photo-wall-viewer/lessons.md - project-site base path, and what is still a phone test
- docs/plans/photo-wall-viewer/phases.md - Phase 1 build steps, checks, and UAT
- docs/plans/photo-wall-viewer/tech-brief.md - Pages workflow, module table, and who may import three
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
