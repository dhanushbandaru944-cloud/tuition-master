---
name: aether-components
description: Build and integrate original Aether React components with semantic markup, explicit states and accessible interactions.
---

# Components

Inspect framework, React version, module resolution and the app's existing primitives. Use an existing component when it meets the task; otherwise compose or build an original one. Do not copy a third-party component's implementation from a reference screenshot or redistribute source without checking its license.

Read [component contracts](references/contracts.md) when selecting Aether exports. Installed source is under `src/aether` by default. Import the stylesheet once in the application root. In Next.js App Router, interactive source already carries a client boundary; follow the target framework's global CSS rules. The core requires React 19 and no animation library.

Choose semantic elements first. Buttons perform actions; links navigate. Label inputs visibly, preserve native validation, and expose asynchronous status. Never wire a fake successful subscription or payment. Accept callbacks for real behavior and disclose demos clearly.

For tabs, connect each trigger and panel with stable IDs, use one tab stop, and support arrow/Home/End keys. For disclosure, native `details` often suffices. Do not add a modal or complex menu without implementing its full focus and keyboard contract. Keep generated IDs unique across instances and stable during hydration.

Test meaningful behaviors with user interaction: success/error recovery, keyboard navigation, disabled states, repeated instances and long content. Check that composed controls remain valid HTML. Return integration instructions, state contracts, and test results. Avoid asserting complete accessibility from a passing automated scan alone.
