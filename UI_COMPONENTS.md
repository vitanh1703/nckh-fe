# Frontend UI system

The runtime source of truth is `src/styles/tokens.css`. Neutral surfaces are the default. Blue is reserved for actions, links, focus and selected state; green means a verified positive outcome; red means error, risk or destructive action.

## Primitives

- `Button`: `primary`, `secondary`, `ghost`, `danger`, `link`; sizes `sm`, `md`, `lg`; supports loading and full width.
- `IconButton`: icon-only action with a required accessible `label`.
- `Input`: connected label, hint/error text and focus/error states. Plain native `<select>` elements are used directly where needed (no dedicated `Select` component exists yet).
- `Chip`: compact filter or selection control. Use `selected`, never a clickable `span`.
- `Badge`: short passive metadata or status. It must not be used as a button.
- `Card`: neutral content container with controlled padding.
- `Modal`: labelled dialog with backdrop and Escape dismissal.

## Shared controls

`src/components/common/Controls.tsx`:

- `Pagination`: page-number pager (`page`, `totalPages`, `onChange`, optional `pending`); renders nothing when there is only one page. Shared by `SearchPage`, `SettingsPage` (server-side paginated "Danh mục ưa thích" list) and `AdminUsersPage`.
- `EmptyHint`: empty-collection message.
- `ViewButtons`: grid/list view toggle.
- `Tabs`: simple tab switcher.

## Product components

- `ProductPrice`: current price, valid original price and discount status.
- `ProductMeta`: platform, shop, sold count and rating evidence.
- `ProductActions`: detail and compare actions used by product cards.
- `ProductCard`: variants `grid`, `list`, `compact`.
- `ProductCollection`: the only repeated-product grid/carousel mapper.
- `ProductDetailActions`: purchase, wishlist, price watch and comparison actions.
- `CompareTable`: accessible comparison table with tied best values.
- `PriceAlertCard`: compact price-drop notification.

## Page rules

1. Use `search-status` for loading and API error surfaces; use `EmptyHint` for an empty collection.
2. Do not style actions by DOM position such as `button:first-child`.
3. Do not use clickable `span` or `div` elements.
4. Avoid inline styles. Use a named component class or token.
5. Product data must come from the API. Presentation components must not invent prices, scores or product facts.
6. Verify at 360px, 768px, 1024px and 1440px and run `npm test` plus `npm run build` before completion.

## Visual baselines

Reference screenshots live in `visual-baselines/`:

- `home-1440.png`: desktop shell and full navigation.
- `home-768.png`: tablet shell with collapsed navigation.
- `home-360.png`: mobile shell and single-column content.

Regenerate them after material layout changes. When the backend is unavailable, these baselines validate the shell, fallback states and responsive layout only—not API-backed product rendering.
