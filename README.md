# VIP Blocks

A WordPress block plugin with three blocks a client would pay for, built to WordPress VIP coding standards:

| Block | What it does | Rendered |
| --- | --- | --- |
| `vip-blocks/faq` + `vip-blocks/faq-item` | Accessible FAQ accordion on native `<details>`/`<summary>`, with schema.org `FAQPage` JSON-LD built from its questions | Server (`render.php`) |
| `vip-blocks/figures` | Case-study figures: up to six headline results, each a value, optional prefix and suffix, and a label, formatted for the site's locale | Server |
| `vip-blocks/booking-cta` | Booking call to action: heading, one line, a button, and an optional floating copy of the button on small screens | Server, plus a small view script for the floating button |

Requires WordPress 6.6 and PHP 8.2 or later (see "What is not tested" for what CI actually runs). No external
services, no network calls, no options, no database writes.

## Why it is built this way

### 1. WordPress VIP rules

- **PHPCS with the VIP rulesets.** `.phpcs.xml.dist` applies `WordPress-VIP-Go` (the platform's rules) and
  `WordPressVIPMinimum` (what every VIP code review applies), on top of the full WordPress Coding Standards (`WordPress`:
  Core, Docs, Extra) and `PHPCompatibilityWP` for PHP 8.2 and later. The text domain and the global prefixes
  (`VipBlocks`, `vip_blocks`) are enforced by the ruleset, not by convention.
- **Exceptions are written down with their reason.** In the ruleset: `get_block_wrapper_attributes` is declared
  auto-escaped (core escapes every value it adds); `tests/e2e/` is not scanned (JavaScript only); and under `tests/`,
  four sniffs are relaxed for test code: `AlternativeFunctions` and `StripTags` (test doubles call the PHP functions core
  wraps), `PrefixAllGlobals.NonPrefixedConstantFound` in the bootstrap, and `Files.FileName` (PHPUnit class naming).
  In plugin code there are two inline `phpcs:ignore` comments, each with its reason: the FAQ wrapper echoes inner
  blocks that each escaped themselves, and a debug-only `trigger_error` reports a missing build.
- **Block API, not custom plumbing.** Each block is a `block.json` (API version 3) built by `@wordpress/scripts`;
  `register_block_type()` reads it. Scripts and styles are declared per block, so a page without a block loads none
  of its assets.
- **i18n ready.** Every string goes through `__()` with the `vip-blocks` text domain, with translator comments where a
  string has placeholders; script translations are wired from `block.json`. `npm run make-pot` writes
  `languages/vip-blocks.pot` through wp-env; no translation ships yet, so `languages/` does not exist in the repository.

### 2. Caching

VIP serves anonymous traffic from a full-page cache, so a block must give the same HTML to every visitor of a URL.

- **Server-side rendering with no per-user data.** All three blocks render in PHP from their saved attributes. Nothing
  reads the current user, a cookie, a nonce, the query string or the time, so the output is safe to cache whole.
- **No queries and no remote calls at render.** The FAQ builds its schema from its own inner blocks' attributes,
  already in memory; nothing calls `WP_Query`, `get_option` or `wp_remote_get`. There is nothing to put in the object
  cache because nothing is fetched.
- **Markup can change without block validation errors.** Saved posts hold attributes, not HTML, so a markup fix needs
  no post re-saved. It reaches visitors when each cached page is refilled: when the post is saved again, when its
  cache entry expires, or after a purge. A markup change that must show at once is deployed with a purge.
- **Assets only where used.** The accordion ships no script at all (native `<details>`). The only front-end script is
  the booking block's view script, loaded by core only on pages that hold that block; it has no dependency and makes
  no request.
- **Known limit: one claim per PHP request.** The page's one `FAQPage` (`Faq_Schema::claim()`) and its one floating
  button (`Booking_Url::claim_float()`) are claimed once per request, not once per post. Two cases lose them:
  1. An archive, search result or Query Loop that renders several full posts in one request: the first post's FAQ
     takes the claim, and the later posts print no JSON-LD.
  2. A theme or SEO plugin that renders `the_content` an extra time before the real output (for an excerpt or a meta
     description): that pass takes the claim, and the visible page loses its JSON-LD or its floating button.

  A site that needs either case calls `Faq_Schema::reset()` and `Booking_Url::reset()` on `loop_start` or `the_post`.
  It is not wired here because the blocks are meant for single pages.

### 3. Security

Block attributes live in the post's comment delimiters, where kses never looks, so a contributor can save any value
over the REST API. The plugin therefore **validates early in `inc/` and escapes late in `render.php`**.

- **Booking link: a scheme allowlist.** `inc/class-booking-url.php` accepts `https` and `http` with a host, `mailto`,
  `tel`, same-site paths and same-page anchors. It refuses everything else: `javascript:`, `data:`, protocol-relative
  `//host`, control characters, whitespace, and any backslash (browsers read `/\host` as `//host`, which would leave the
  site). The template then escapes with `esc_url()` given the same scheme list.
- **One rule in two languages.** The editor carries a copy of the rule (`src/shared/booking-url.js`) so it can warn
  before saving; the server stays the authority. Both are tested against one fixture, `tests/fixtures/booking-urls.json`
  (8 allowed, 20 refused). A divergence between them fails only if a fixture row reaches it, so every new case found
  goes into the fixture; the backslash rows were added this way, red in both suites before the fix.
- **Text fields.** Headings, labels and lines are stripped to plain text and printed with `esc_html()`. The FAQ heading
  and question allow `em` and `strong` (the question also `code`) through `wp_kses()`; the answer goes through
  `wp_kses_post()`.
- **Bounded input.** Figures are type-checked, capped at six items, prefixes and suffixes at six characters and
  non-numeric values at twelve. Heading levels are checked against 2, 3 and 4 in PHP, not only in `block.json`.
- **JSON-LD cannot break out of its script element.** The schema is encoded with `JSON_HEX_TAG | JSON_HEX_AMP`, so an
  answer containing `</script>` is written as unicode escapes, and printed with `wp_print_inline_script_tag()`.
- **Tested from the outside.** The e2e suite saves a post whose booking URL is `javascript:` and asserts the front end
  never prints it.

### 4. Accessibility and the front end

- **Accordion:** native `<details>`/`<summary>`: keyboard operable, announced as expanded or collapsed by screen
  readers, working with JavaScript off. Targets are at least 44px high (WCAG 2.5.8 asks 24px).
- **Figures:** a real list (`role="list"` kept, because Safari drops list semantics under `list-style: none`): one
  column up to 768px, two from 769px, and from 1025px as many columns of at least 12rem as fit.
- **Booking button:** text vertically centred, 44px minimum height, a 3px focus outline.
- **The floating copy** follows Gráfica's house rule for mobile calls to action: it floats with no bar or band behind
  it, and never more than two on a small screen. It shows only at 768px wide or less, and only while both hold:
  1. The page has scrolled past the bottom of the first `.wp-block-cover` in `main`, or else of `main`'s first child, or
     else of one screen height.
  2. The in-flow button is out of view.

  Only the first booking block with floating turned on may float, so this plugin adds one floating button and leaves
  room for one from the theme; it cannot count the theme's. While it shows, the page gets `scroll-padding-bottom` so a
  focused element is not hidden behind it (WCAG 2.4.11). Its entrance animation is skipped under
  `prefers-reduced-motion`.
- **Colours come from the theme.** The blocks use `currentColor` and the theme's `.wp-element-button` colours, so text
  contrast is the theme's pair. The focus ring is `currentColor`, the button's text colour, drawn on the page
  background: on a theme whose button text matches its page background, the ring will not show, and the theme must
  set one.
- **FAQPage and search.** The JSON-LD is a well-formed schema.org `FAQPage`. Google no longer
  shows it as a rich result: in August 2023 it limited FAQ rich results to "well-known, authoritative government and
  health websites" ([Search Central blog, 8 August 2023](https://developers.google.com/search/blog/2023/08/howto-faq-changes)),
  and from 7 May 2026 it stopped showing them at all (Search Central changelog,
  [8 May 2026](https://developers.google.com/search/updates#faq-deprecation) and
  [15 June 2026](https://developers.google.com/search/updates#removing-faq-rich-result)); all read on 9 December 2026.
  A page with two FAQ blocks gets one `FAQPage`, built from the first block that has schema on and a complete question and answer; merging them is a possible next step.
- The house rule on phone menus (a hamburger opening a full-height menu) governs a site's navigation and has nothing to
  apply to in these blocks.

### 5. Review

**Design Reviewer Checklist** (Gráfica's front-end review list), applied to the blocks' output. Each line says how it is
known.

| Checklist item | Status | How it is known |
| --- | --- | --- |
| Text within buttons sits vertically centred | Applies, built | `align-items: center` on the button and its floating copy (`src/booking-cta/style.scss`) |
| A max of two mobile CTAs | Applies, limited on the plugin's side | The plugin floats one button at most; e2e asserts it is hidden on load and on desktop and shows on a phone after scrolling. Not tested: a second booking block, or the in-flow button in view |
| Site is navigable using the tab key | Applies, tested | e2e opens and closes a question from the keyboard; axe WCAG 2.2 AA on the three blocks |
| Focus state passes contrast | Applies, not tested | axe does not measure focus rings; see the focus ring limit above |
| Colors are ADA compliant | Applies, inherited | Colours are the theme's; axe passes on the default theme only, another theme must be re-checked |
| Font hierarchy H1 > H2 > H3 > H4 > p | Applies, constrained | Block headings are limited to levels 2 to 4, checked in PHP; the page's H1 is the theme's |
| Content and fonts do not break or overflow at any screen size (especially 769px); check flex content at 770px | Applies, tested | e2e asserts no horizontal scroll at 375, 768, 770, 1024 and 1280px and saves a screenshot at each |
| Animations are seamless | Applies, built | One 200ms entrance, off under reduced motion |
| Form fields, popups, cards | Not applicable | The blocks hold no form, popup or card |
| Navigation, hamburger, menus, logo, favicon, page h1, heroes, slider dots | Not applicable | Theme and site items, not block output |

**The checks.** CI (`.github/workflows/ci.yml`) runs on every push, in four independent jobs, so a red in one job does
not hide another:

1. PHPCS (VIP + WPCS).
2. PHPUnit on PHP 8.2 and 8.4.
3. One JavaScript job whose steps run in order and stop at the first failure: ESLint, Stylelint, Jest, the build, and
   a build check. The build check runs right after a fresh build in CI, so there it catches a missing block or file;
   it catches a stale `render.php` only in a local tree.
4. Playwright e2e in wp-env: front end, keyboard, axe, five widths, the `javascript:` URL, and the editor inserting the
   three blocks and passing axe on them.

**The reds provoked on purpose.** A green is trusted only next to a red that proves the check can fail. Four are
provoked:

- **PHPCS: branch `control/phpcs-red`.** Commit `81e17cc` adds `inc/planted-violation.php`, which echoes a superglobal
  unescaped. Its CI run fails on PHPCS alone, on that file, with `WordPress.Security.EscapeOutput` and the VIP
  undefined-superglobal-index sniff; every other job stays green. The branch is **never merged** and stays in the
  repository as the standing proof that the PHPCS gate is live, so the repository always shows one red branch, on
  purpose. Re-run its workflow to see it fail again.
- **e2e: branch `control/e2e-red`.** Commit `7fdc0ff` adds one test that opens a page and then asserts `1` is `2`.
  Its CI run (48364968846) fails in the Playwright job alone; the other four jobs stay green. It is never merged. The
  same run is the control for the artefact upload: its `e2e-artifacts` holds the screenshots and the failed test's
  screenshot, error context and retry video, and no `trace.zip` and no `storage-states/admin.json`. The base config
  records a trace on failure, so the exclusion in `ci.yml` is what keeps it out.
- **Secrets: the pre-commit hook.** `.githooks/pre-commit` runs gitleaks over the staged changes, redacted and verbose.
  Its control is a decoy token added with `git add -f`, which the hook must block.
- **Unit tests: the URL fixture.** The backslash rows above were added first and failed three tests in PHPUnit and
  three in Jest before the fix made both pass.

ESLint, Stylelint and the build check have no standing provoked red in this repository.

**What is not tested.**

- The unit tests run without WordPress: `tests/php/unit/TestCase.php` stubs the few core functions the classes call
  (`wp_strip_all_tags`, `wp_parse_url`, `number_format_i18n`, `wp_json_encode`), with Brain Monkey. They prove the
  plugin's logic against those stubs. The real core and the late escaping in `render.php` are exercised only by the
  e2e suite.
- e2e runs on the WordPress version wp-env installs (the latest), not on 6.6.
- e2e runs on the default theme wp-env installs. That theme pins a search button (a template part styled
  `is-style-sticky-bottom`) to the bottom right of the screen, and at 375px it sits on the first FAQ toggle when the
  page loads: the square in the screenshots is the theme's, not this plugin's. The suite asserts that no plugin element
  covers the toggle and that the toggle is on top once scrolled to the middle of the screen; the full-page screenshots
  draw the theme's bar in the flow, because a full-page capture would pin it over unrelated content. Another theme's
  fixed or sticky elements are not tested.
- gitleaks runs only in the local hook, which each clone must turn on and `--no-verify` skips; CI has no secret scan.

## How to run it

Prerequisites: PHP 8.2+, Node from `.nvmrc`, gitleaks on your `PATH` for the pre-commit hook, and Docker for the e2e
suite. Everything else stays inside the project: PHP dependencies in `vendor/`, Node dependencies in `node_modules/`.

```sh
# once per clone
git config core.hooksPath .githooks

# PHP (Composer as a project-local composer.phar, checksum-verified; or your own composer)
php composer.phar install
vendor/bin/phpcs
vendor/bin/phpunit -c phpunit.xml.dist

# JavaScript
npm ci
npm run lint:js
npm run lint:css
npm run test:unit
npm run build
npm run check:build

# End to end: needs Docker for wp-env
npm run wp-env start
npm run test:e2e
```

**Deploying.** `build/` is not committed. On a plain WordPress install, run `npm run build` and copy the folder into
`wp-content/plugins/`. On VIP, which deploys from git, either commit `build/` on the branch you deploy, or build in CI
and push the result to the deploy branch. Without `build/` the plugin registers nothing and, with `WP_DEBUG` on, says
so in the log.

## Layout

```
vip-blocks.php          plugin header, block registration, text domain
inc/                    validation and data: Booking_Url, Faq_Schema, Figures
src/<block>/            block.json, editor script, render.php, styles (view.js for the booking block)
src/shared/             editor helpers, including the JS copy of the URL rule
tests/php/              PHPUnit
tests/js/               Jest
tests/e2e/              Playwright in wp-env
tests/fixtures/         the booking URL cases both suites read
bin/check-build.mjs     fails when build/ does not match src/ (missing block, missing file, stale render.php)
```

## Licence

GPL-2.0-or-later. Built by Grafica Group.
