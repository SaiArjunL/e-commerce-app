# Amazon Pay Feature Implementation Plan

## Goal

Add an Amazon Pay-style payment experience to the ShopSphere storefront with navigation from the home page and a complete in-app checkout flow.

The implementation is a front-end demo. It must use mock payment state only and must not collect card numbers, bank details, passwords, OTPs, or other PII. Real charging requires a server-backed Supabase/payment-provider integration and is explicitly outside this UI-only phase.

## Relevant Existing Surfaces

- `src/App.tsx`: storefront, product catalog, cart state, and cart drawer.
- `src/App.css`: desktop/mobile storefront and cart styling.
- `src/App.test.tsx`: initial Vitest/Testing Library coverage.
- `docs/domain.md`: cart and checkout domain rules.
- `.github/instructions/frontend.instructions.md`: responsive and keyboard-accessibility requirements.

## UX and Navigation

1. Add an **Amazon Pay** entry to the existing top navigation strip.
2. Add a prominent Amazon Pay panel or card on the home page so the feature is discoverable outside the cart.
3. Clicking either entry opens an Amazon Pay hub as a main in-app view rather than navigating away to an external Amazon domain.
4. Preserve the existing SPA behavior: use React state/view types instead of introducing a router dependency or changing the catalog route model.
5. Provide a clear **Back to ShopSphere** / close action on every Amazon Pay screen.

## Amazon Pay Hub

Create a branded view with:

- `Your balance` mock balance
- `Reward points` or cashback summary
- `Recent transactions`
- Primary actions: `Pay`, `Add money`, `Send gift card`, and `View transactions`
- A short session/logout-style account summary using no real PII

The hub should remain responsive and not imply that real funds or live provider accounts are attached.

## Complete Cart Checkout Flow

From the cart drawer:

1. Replace or supplement the existing checkout button with a state-driven Amazon Pay checkout launch.
2. Reuse the cart subtotal and cart contents.
3. Require at least one cart item.
4. Open checkout in an overlay or dedicated view with ordered steps:
   - Review order
   - Choose payment method
   - Confirm
   - Success
5. For the review step, show item count, line item summary, subtotal, shipping, and total.
6. For payment selection, offer mock methods only:
   - Amazon Pay balance
   - Mock debit/credit card ending in a fixed demo number
   - Cash on delivery
7. Disable `Continue` until a payment method is selected.
8. On confirmation, show a loading/progress state, then success state.
9. On success, clear cart items, show order reference and estimated delivery text, and provide `Continue shopping` plus `View transactions`.
10. Handle closing and browser back semantics consistently in the SPA, including Escape-key dismissal for modal views where applicable.
11. Preserve existing quantity decrement behavior: decrement to zero removes the item implicitly and quantity must never become negative.

## State Model

Keep the feature typed and local to `App.tsx` unless the implementation complexity warrants small typed components in the same file or a nearby feature module.

Suggested typed state:

- `storeView`: `shop | amazon-pay`
- `checkoutStep`: `closed | review | payment | confirm | processing | success`
- `selectedPaymentMethod`: typed union for demo balance, demo card, or cash on delivery
- Existing cart state remains `Record<number, number>`

Prefer derived values for item count, subtotal, shipping, and total. Do not duplicate totals across components.

## UI Components and Structure

Even if implemented in `App.tsx`, separate clearly named helper components or render functions for:

- Amazon Pay navigation entry
- Amazon Pay home/hub
- Checkout header and step indicator
- Order review
- Payment method selection
- Checkout confirmation
- Processing state
- Order success

Reuse existing header, cart drawer, product cards, and CSS variables.

## Styling

- Add responsive styles in `src/App.css`.
- Use the existing ShopSphere navy, orange, and yellow palette while retaining recognizable Amazon Pay-style sections.
- Add clear selected, disabled, focus, hover, success, and error states.
- Keep checkout and hub widths bounded on desktop and full-width with safe padding on mobile.
- Preserve keyboard navigation and visible focus indicators.
- Ensure long titles and transaction lists do not break the layout.

## Testing

Add focused tests to `src/App.test.tsx` that verify:

1. The home page renders an Amazon Pay entry.
2. The Amazon Pay entry opens the hub and the back action returns to shopping.
3. A product can be added to the cart and launched into Amazon Pay checkout.
4. Checkout cannot proceed until a payment method is selected.
5. The confirmation/submission state reaches success and clears the cart.
6. Closing the cart or checkout works without mutating cart contents unexpectedly.
7. Existing catalog and cart smoke behavior remains covered.

Mock timers or async state helpers if processing is intentionally timed. Avoid assertions tied only to styling or implementation constants.

## Validation Gates

The implementer should run the smallest relevant test set first, then all repository gates:

- `npm test`
- `npm run typecheck`
- `npm run lint`
- `npm run build`
- `npm run dev` and manual desktop/mobile smoke test

## Security and Production Boundaries

- Do not collect or log payment credentials or PII.
- Do not add public keys or secrets for a real provider during this UI phase.
- Do not claim that mock balance or demo card methods are real Amazon accounts or funds.
- Label demo data clearly in the interface.
- Before real payment acceptance, move checkout authorization and charge creation to Supabase Edge Functions or a server backend and use provider-hosted/secure tokenization.

## Acceptance Criteria

- Amazon Pay is reachable from both the home-page navigation and a home-page promotional surface.
- A shopper can move from the catalog/cart to review, payment selection, confirmation, success, and return to shopping.
- Cart totals are correct and cart quantities remain non-negative.
- The flow is fully usable at desktop and mobile widths.
- The implementation is keyboard accessible and has visible focus states.
- Existing product search, category filtering, and cart interactions continue to work.
- There are no real credential fields, real charges, PII persistence, or secret provider configuration.

## Review Fixes

- Modal overlays must trap keyboard focus, set an initial focus target, restore prior focus on close, and support Escape dismissal outside processing.
- Processing timers must be stored and cleared on unmount.
- Payment radio options must support arrow-key selection and visible focus indicators.
- Tests must cover Escape close behavior, quantity decrement to zero, and keyboard payment selection.
