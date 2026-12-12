# Domain

- Product: sellable item with title, price, optional old price, category, image, rating, and review count.
- Cart: maps product IDs to quantities and calculates a subtotal.
- Category: a product classification used for filtering.
- Search: case-insensitive title filtering combined with the active category.

Cart quantities must never become negative. Checkout is not completed locally and requires an authenticated, server-backed payment flow before production use.
