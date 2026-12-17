# Coding Standards

The rules a review holds every change to. Rules marked _(checked)_ are enforced by
tooling; the rest are judgement calls the reviewer applies. Existing code that
predates a rule stays as it is until a change touches it.

## Prose in code

- **Comments**: code carries its own meaning. Write doc comments (Rust `//!` per
  module and `///` per public item, JSDoc on exported TS symbols), short. Reasons
  behind a change go in the commit message or the PR, not into inline `//`, `/* */`,
  `{/* */}` or `#` comments, in source and config/CI files alike, whatever the
  surrounding comment density.
- **Dashes**: separate clauses with a comma, colon, semicolon, parentheses or a
  second sentence. This covers UI strings, comments and doc comments; the em dash (—)
  and the parenthetical en dash (–) are out. Number ranges keep the en dash ("5–20 €").

## Code shape

- **Helpers**: write logic inline where it is used. A small helper used once or
  twice is a finding: inline it. Extract a utility function only once the same
  logic is needed in more than a few places, or when it is a real unit worth its
  own tests (e.g. filtering, parsing). Reading one feature must not mean hopping
  through a chain of tiny one-line wrappers across files.

## Rust

- **Docs**: services set `#![warn(missing_docs)]`; `just doc` fails on broken
  intra-doc links _(checked)_.
- **Transactions**: every rorm transaction is resolved explicitly on every path:
  `commit` on success and on read-only paths, `rollback` before an early `Ok(..)`
  that discards the writes.
- **Output**: long-running code logs through `tracing`. One-shot cli subcommands may
  print their result for the operator (an invite link, a sync report) with `println!`,
  and config errors before tracing init go to `eprintln!`.

### HTTP API

- Auth lives in the route groups' middleware (`AuthRequiredLayer`, role layers),
  never in per-handler checks.
- Schemas derive `Serialize`/`Deserialize` + `JsonSchema` (via
  `galvyn::core::re_exports::schemars`). Every inbound string is bounded with
  `MaxStr<N>`; timestamps are `SchemaDateTime`/`SchemaDate`.
- `MaxStr<N>` counts bytes. Cut a string to fit on a char boundary within N bytes,
  never by `chars().take(N)`.
- Handler function names are OpenAPI operation ids: unique across the service.

## Frontend

- **Styling**: Tailwind utilities only. Raw CSS is kept to what utilities cannot
  express (`@keyframes`, SVG dash animation, `env(safe-area-inset-*)`) and lives in
  the Tailwind entry file; a new stylesheet or a grown one is a finding.
- **Dark mode**: text goes through `Text`, `Strong`, `Subheading`, `Description`,
  `Badge` from `components`. A raw element with a colour class carries its `dark:`
  twin (`text-zinc-500 dark:text-zinc-400`, `border-zinc-950/10 dark:border-white/10`).
- **Route files**: a `.tsx` under `routes/` defines exactly one component, the route
  component. App-local components go in `src/components/`, reusable ones in the
  shared `components` library.
- **Sidebar brand**: the app brand/logo in a sidebar or mobile navbar links to `/`
  with `activeOptions={{ exact: true }}`; pointed at a section, fuzzy matching would
  keep it highlighted throughout that section. Section defaults are chosen by index
  routes and their redirects (`/admin` -> `/admin/items`).
- **No dialogs**: a flow opens inline
  where it was started (a row that expands into its editor, a section that unfolds
  below its button, a destructive button that turns into "Delete for good?" +
  Cancel) or is a page of its own. Dialog, sheet and drawer imports are banned by
  eslint _(checked)_; the files exempted at the end of `eslint.config.js` predate the
  rule, and that list only shrinks.

### i18n

- **Keys**: exactly `category.slug`. The category is
  one of `heading` (headings, section titles), `label` (labels, short notes), `button`
  (anything clickable: buttons, links, menu items), `description` (longer text),
  `error`, `toast`, `accessibility` (e.g. `aria-label`). The slug is kebab-case;
  i18next plural suffixes (`label.positions_one`) belong to it.
- **Namespaces** _(checked)_: a component binds at most two. Its page namespace as
  `const [t] = useTranslation("<namespace>")`, and the general one as
  `const [tg] = useTranslation()`. A page string another page needs is promoted to
  the general namespace, never pulled in as a third namespace or via the `ns` option.
- German (`de`) is primary; `en` carries the same keys (`scripts/translation_scanner.py`).
