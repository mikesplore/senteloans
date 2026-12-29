# AGENTS.md

Instructions for AI coding agents (Claude Code, Codex CLI, and other MCP/CLI tools) working in this repository.

## Token Optimization: Always Use `rtk`

Prefix shell commands with `rtk` (Rust Token Killer) whenever supported to minimize token usage on command outputs.

* Run `rtk <command>` instead of raw verbose commands (for example: `rtk git status`, `rtk git diff`, `rtk git log`, `rtk ls`, `rtk find`, `rtk grep`, `rtk cat`, `rtk npm test`, `rtk npm run build`).
* Only bypass `rtk` when a command requires raw, uncompacted output (for example, exact binary checks or interactive prompts), or when `rtk` explicitly does not support the command.
* Check `rtk gain` or `rtk --help` if unsure whether a command is proxied.
* Use the global `rtk` hook setup (`rtk init --global`) if shell commands are not automatically rewritten, and verify with `rtk gain`.
## Hard Engineering Constraints

* **File size limit:** Keep every source file modular and strictly under 300 lines. Split large views, forms, or API handlers into focused modules before they grow past 300 lines.
* **No em dashes:** Never use em dashes in visible UI copy, labels, badges, comments, or documentation. Use commas, colons, parentheses, or hyphens instead.
* **Preserve existing behavior:** Do not break routes, auth/session handling, branch scoping, or M-Pesa/API integrations during UI or refactor passes.
* **Single source of truth:** Derive dashboard counts, open loan tallies, borrower counts, and financial totals from consistent filtered state so numbers never contradict across views.

## UI / UX Standards (Star Value)

* **Theme:** Clean, high-contrast Warm Minimalist / Material 3 light surfaces (neutral off-white canvas, crisp white cards with 1px subtle borders, one primary forest-green accent, muted semantic badges for pending, overdue/reversal, and repaid states).
* **Typography & numbers:** Use tabular numerals for all KES amounts, balances, rates, and percentages.
* **Layout & ergonomics:** Avoid cluttered or competing full-width hero/CTA color blocks. Ensure sidebar footers, buttons, and forms have clean flex spacing and work comfortably on small mobile viewports.

## Domain Conventions

* Use **Loan Officer** everywhere for the field staff role (do not reintroduce legacy "Agent" labels).
* Role scope:
  * **Admin:** Company/platform-wide oversight across all branches.
  * **Manager:** Branch/operations oversight (safely handle `null` or unassigned branch values).
  * **Loan Officer:** Field onboarding, borrower search, applications, and assigned portfolio.
  * **Borrowers:** Phone-contactable client profiles, not back-office staff accounts.
* Always label transaction directions explicitly in M-Pesa receipts and histories (for example: `Received`, `Reversal`, `Refund`, `Disbursed`) instead of showing bare negative amounts.
