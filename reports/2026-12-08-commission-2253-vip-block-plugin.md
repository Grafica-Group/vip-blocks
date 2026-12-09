# Commission 2253 · Portfolio piece 1, run 4 · VIP block plugin

Claude Code headless (claude -p), Opus 5.5, in ~/proyectos/vip-blocks · plan row 15 · sent by PM 12.08.09 ·
08/12/2026, 22:59 to 23:11 CST.

## 1. Premise, as measured at 22:59:10 CST

- HEAD = origin/main = `8828804`. Branch `control/phpcs-red` at `81e17cc`, local and on origin.
- `gh run view 48231874019 --exit-status` (main, 8828804): exit 0, 5 jobs green, e2e included.
- `gh run view 48231879344 --exit-status` (control/phpcs-red): exit 1, PHPCS alone red, on `inc/planted-violation.php`
  line 8 (escaping, undefined superglobal index). Read from the job log.
- No README.md; `reports/` empty.
- Run 3's death time, 22:53:51, was quoted, not measured. Everything else in the premise held.

## 2. What this run did

1. **README.md** written: VIP rules, caching, security, accessibility, review against the Design Reviewer Checklist
   (item by item: applies and built, tested, inherited, not tested, not applicable), the provoked reds with
   `control/phpcs-red` named, what is not tested, how to run and deploy it.
2. **Sonnet critic** on the README, read-only, given the files and not my conclusions: 5 P1, 10 P2, 1 P3 (bundle).
   All five P1s fixed and re-checked by me against the file afterwards:
   - Figures columns: the claim was "up to three from 1025px"; the CSS fits as many 12rem columns as there is room for.
     Fixed in the README and in the SCSS comment, not in the layout.
   - "A red for each check": overclaim. Rewritten to name the three provoked reds (PHPCS branch, gitleaks decoy, URL
     fixture) and to say which checks have none.
   - Focus contrast "tested": axe does not measure focus rings. Row now says "not tested", and the `currentColor` ring
     limit is written out.
   - **A real defect:** the booking URL rule accepted `/\evil.example.com`, which browsers read as `//evil.example.com`.
     Three fixture rows added first: PHPUnit exit 1 (3 failures), Jest exit 1 (3 failures). Then PHP and JS both refuse
     any backslash: PHPUnit 41 tests OK, Jest 33 passed.
   - Private references: the Google Doc ID and the DS29/DS30 numbers removed from a document hiring teams will read;
     the checklist is named, and the two rules are stated in plain words.
   P2s fixed in the README: the exceptions list made complete, the floating-button rule described as `view.js` does it,
   the one-claim-per-request limit (archives and extra `the_content` passes) with its `loop_start` fix, the cache
   refill and purge, Google's 2023 FAQ rich-result restriction, the stubbed unit tests, gitleaks and Docker as
   prerequisites, the VIP deploy of `build/`, the JS job being sequential. Also fixed: the `Faq_Schema::reset()`
   docblock, and `readme.txt` dropped from `package.json` `files` (the file does not exist).
3. **e2e widths** 375, 768, 1280 widened to 375, 768, 770, 1024, 1280, so the checklist's 769/770 line is asserted.
4. **gitleaks before the push:** `core.hooksPath` = `.githooks`; a random `ghp_` decoy committed with `git add -f`:
   exit 1, `RuleID: github-pat`, HEAD unchanged, decoy removed. Real commit `0fc0ca5` passed the hook; then
   `gitleaks git --log-opts=origin/main..HEAD`: 1 commit scanned, no leaks, exit 0.
5. **Local suite before the commit:** phpcs, phpunit, lint:js, lint:css, test:unit, build, check:build: each exit 0.

## 3. CI, read by gh in the same window

| Run | Ref | Commit | `--exit-status` | Jobs |
| --- | --- | --- | --- | --- |
| 48233653875 | main | 0fc0ca5 | 0 | PHPCS, PHPUnit 8.2, PHPUnit 8.4, JS, e2e: all green |
| 48231879344, attempt 2 (rerun 05:10:41Z) | control/phpcs-red | 81e17cc | 1 | PHPCS red on the two planted sniffs; the other 4 green |

`control/phpcs-red` is left in place, unmerged, and named in the README as the provoked red. The commit of this report
starts one more CI run on main, read in the session's closing reply, not here.

## 4. Left, not done

- From the critic's P2s, not built: a CI secret scan (gitleaks only runs in the local hook); e2e for a second booking
  block and for the in-flow button in view; an e2e leg on WordPress 6.6; merging two FAQ blocks into one FAQPage;
  splitting the JS job; a focus ring colour that does not depend on the theme. Each is written in the README as a limit.
- The critic's point that `esc_url()` strips backslashes (its own estimate, about 85% sure) was not measured; the
  backslash is now refused before escaping, so the question no longer decides the output.
- The README critic ran once. Its P1 fixes were re-checked by me, not by a second critic.

Method failure: my first README draft asserted more than the code proved (five P1s, including "a red for each check" and a tested focus contrast) because I wrote claims from reading the design intent in comments before checking each against a test; my second draft miscounted the URL fixture (10 allowed for 8) and asserted reds "seen during development" that this run never saw, both caught only by my own re-count; and the push's exit status was first read through a pipe, replaced by reading origin/main.

PARA: none — a report inside the private repository Grafica-Group/vip-blocks, Gráfica's own portfolio piece, no client file
Bytes above this line: 5217 · sha256 bc595b689242be4c2571d0f62a95dbdd8d3c3c89f485755b705c730349597bb7
