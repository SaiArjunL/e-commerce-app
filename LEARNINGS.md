# Learnings

Agents must read this file before planning, coding, reviewing, or running QA.

## Entries

- Amazon Pay is implemented as a typed, local demo flow with mock balances and provider-neutral payment methods; real charges must remain server-backed.
- The checkout state is explicitly stepped through review, payment, confirmation, processing, and success, with processing blocking close actions until completion.
- **[2026-12-13 | Reviewer / Modal checkout]** Checkout and cart overlays could leave keyboard focus outside the active modal, and processing timers could outlive unmount.
  - **Fix / Rule:** Trap Tab focus while overlays are open, restore the prior focus on close, clean up processing timers on unmount, and test close/decrement edge cases.
- **[2026-12-13 | QA / Cart test selector]** A decrement-to-zero test matched the product title in the underlying catalog rather than the cart drawer.
  - **Fix / Rule:** Assert drawer-specific empty-state copy and cart count, or scope queries to the drawer, for cart edge-case tests.
