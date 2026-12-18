---
name: aether-review
description: Review a frontend implementation for visual coherence, accessibility, responsive behavior and integration defects with concrete evidence.
---

# Review

Read the user's acceptance criteria and design brief. Review the actual route and source, including installed Aether components and any local modifications. Separate functional defects from subjective aesthetic preferences. Prioritize blocked tasks, inaccessible controls, data loss and misleading product claims before polish.

Use [the evidence matrix](references/review.md) to choose checks appropriate to the change. Run the available type/build checks and meaningful interaction tests. If a tool is unavailable, report that limit rather than marking a check passed. Record the command, environment and observed outcome.

Walk the primary task with keyboard only; confirm visible focus, semantic labels and truthful success/error states. Check tabs, disclosures, forms and clipboard failure where present. Scan with an accessibility tool and inspect contrast/focus manually; automated results cannot prove complete conformance.

Inspect narrow and wide layouts, long text, empty/error/loading states and reduced motion. Compare document scroll width to viewport width. Confirm animation cleanup and native scrolling when effects are disabled. Verify that dependency licenses, copied-source notices and reference provenance are preserved.

Report actionable findings with file/line or route/state, reproduction, impact and a concrete remedy. If authorized to fix issues, apply focused changes and rerun the affected checks. Final reporting should distinguish verified behavior, remaining defects, and checks not performed. Do not claim a performance score or browser coverage that was never measured.
