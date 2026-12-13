<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Design system — do not deviate

This project has a fixed design system documented in [design.md](design.md). It captures the
existing, source-of-truth patterns (profile dropdown, order-detail layout, payment section,
legal/agreement modal, tokens, app shell, icon system).

**Before any UI, component, layout, CSS, or `globals.css` change you MUST read [design.md](design.md)
and stay within it.** Reuse the documented classes/components; use the `:root` tokens; do not
introduce new visual languages, new class systems, or parallel components. If a genuinely new
pattern is required, add it to design.md first, then implement it so doc and code stay in sync.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
