# vip-blocks

Portfolio piece: a Gutenberg block plugin (FAQ accordion with FAQPage schema, case-study
figures, booking call to action) built to WordPress VIP coding standards. Remote: private
`Grafica-Group/vip-blocks`, branch `main`.

## Commands

- PHP: `vendor/bin/phpcs`, `vendor/bin/phpunit -c phpunit.xml.dist`. Composer is the
  project-local `composer.phar` (checksum-verified, git-ignored): `php composer.phar install`.
- JS: `npm run lint:js`, `npm run lint:css`, `npm run test:unit` (Jest), `npm run build`,
  `npm run check:build`.
- e2e: `npm run test:e2e` needs wp-env, which needs Docker. This Mac has no Docker: e2e runs
  in GitHub Actions only. Do not start wp-env here; it hangs.

## Rules

- Nothing installed system-wide. Dependencies stay in `vendor/` and `node_modules/`.
- Hooks: `git config core.hooksPath .githooks` once per clone; the pre-commit runs gitleaks.
  Negative control: a `github-pat` decoy added with `git add -f` (see the hook's comments).
- Every check is shown red before it is trusted green. The booking URL allowlist has one
  fixture, `tests/fixtures/booking-urls.json`, read by both PHPUnit and Jest: change the
  rule in `inc/class-booking-url.php` and `src/shared/booking-url.js` together.
- Escape late in `render.php`; validate early in `inc/`. Block attributes are not filtered
  by kses.
- CI green is read with `gh run view <id> --exit-status`, never inferred.
