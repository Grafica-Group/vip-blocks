# Commission 2271 · vip-blocks: the square over the first FAQ toggle, the FAQ rich-result line, ready to go public

Claude Code headless (claude -p), Opus 5.5, in vip-blocks · plan row 15 · sent by PM 12.09.01 · opened 09/12/2026
00:50 CST, report written 01:04 CST (clock read; a first version said 01:05, ahead of the clock, corrected). The visibility is not changed here: the PM flips it after Luis's yes.

**Premise, checked first.** origin/main was 6ca2bed; its newest CI run on main, 48234133557, read `success` and
`gh run view 48234133557 --exit-status` exit 0, headSha 6ca2bed.

## 1. The square over the first FAQ toggle

**Where.** Run 48234133557, artefact `e2e-artifacts`, `screenshots/front-375.png`, 375px wide: a white bordered square
with a magnifier icon over the first toggle's marker («Do you host?», its «−» hidden). At 1280px the same square sits
at the right edge over no content. Kept as `reports/2026-12-09-c2271/front-375-before-run-48234133557.png`
(sha256 `b4b4e80df329120bc55ef852906e37de87dc06d7c18f87e715773ae9e5eadb9e`).

**What draws it (the DOM, measured in CI at 375×900).** A probe on branch `c2271-probe`, commit c80b170, run
48247359223, read `document.elementFromPoint` at the marker (summary right edge less 8px, vertical centre):

- top element: `button.wp-block-search__button.has-icon.wp-element-button`, the core Search block in button-only mode;
- its container: `div.is-style-sticky-bottom.wp-block-template-part`, computed `position: sticky`, box x 260 to 375,
  y 803 to 900 in a 900px viewport;
- no element of this plugin in the stack.

So it is the test site's theme (the default theme wp-env installs): a template part pinned to the bottom right of the
viewport. It is not an admin bar control, not a focus ring, not the plugin's floating booking button (hidden above
768px and dark). In fix run 48248152331 the same element covers the marker for a logged-out visitor
(`loggedIn: false`), so it is not logged-in-only UI either. Verdict: the harness's, not the plugin's.

**The red, then the fix.**

| Run | Commit | Result | What it shows |
| --- | --- | --- | --- |
| 48247359223 | c80b170 (probe) | e2e failure, other 4 jobs success | `onTop: false` at the marker, cover = the theme's search button |
| 48248152331 | c9d6d54 (fix) | `--exit-status` 0, all 5 jobs success | `coverInPlugin: false` for admin and visitor; `onTop: true` once the toggle is centred |

The fix is in the harness and the README's test notes, not in `src/`:

- `tests/e2e/blocks.spec.js`: the test «no plugin element covers the first FAQ toggle at 375px» runs as admin and as a
  visitor with an empty storage state, asserts the login state of each (so the visitor case cannot silently run logged
  in), asserts that whatever covers the marker on load is not a plugin element, and asserts the toggle is on top once
  scrolled to the middle of the screen. It saves `toggle-375-{admin,visitor}-{loaded,centred}.png`.
- The five full-page screenshots set `.is-style-sticky-bottom { position: static }` after the overflow assertion and
  before the capture: a full-page capture draws a sticky element where it was in the first screen, over unrelated
  content.
- README, «What is not tested»: one bullet naming the theme's sticky search button as the square.

**After, same width.** Run 48248152331, `front-375.png`: the toggle's «−» is clear and the theme's button sits in the
flow at the foot of the page. Kept as `reports/2026-12-09-c2271/front-375-after-run-48248152331.png` (sha256
`f4a2b6d68cdfd4011cf6f49712c148a356118e2d51419e533394c33b4ef0400a`). The viewport capture of the probe run, square on
the toggle, is `reports/2026-12-09-c2271/toggle-375-loaded-run-48247359223.png` (sha256
`4294ae4fc9bf936ca66d81fe5a9929404303f82ea5274729c77d2c11774f4d93`).

**What discriminates and what does not.** `onTop` read false on load (run 48247359223) and true centred (run
48248152331) on the same page, so that assertion can fail. `coverInPlugin` has never been seen true: no run put a plugin
element over the toggle, so its red is not provoked. Checklist focus item on the FAQ block: a theme's sticky part can
hide a focused toggle (WCAG 2.4.11), and the plugin cannot know about it; not tested beyond this theme.

## 2. The FAQ rich-result line (README lines 104 to 109)

**Before:** «Since August 2023, Google shows FAQ rich results only for well-known government and health sites, so for
most sites it is not a rich result.»

**Sources, read on 09/12/2026 with curl (HTTP 200):**

- https://developers.google.com/search/blog/2023/08/howto-faq-changes, «Tuesday, August 8, 2023»: «Going forward, FAQ
  (from FAQPage structured data) rich results will only be shown for well-known, authoritative government and health
  websites.»
- https://developers.google.com/search/updates, May 8 2026, «Deprecating the FAQ rich result feature»: «This feature
  will no longer appear in Google Search starting May 7, 2026.» June 15 2026, «Removing documentation for the FAQ rich
  result feature»: «The FAQ rich result feature is no longer shown in Google Search results». Anchors
  `#faq-deprecation` and `#removing-faq-rich-result` both present on the live page.
- https://developers.google.com/search/docs/appearance/structured-data/faqpage now redirects to
  `search/updates#removing-faq-rich-result`.

**Decision taken, and why.** The commission offered citing the August 2023 page or rewording the line to it. Either
alone would leave the line false today, because Google stopped showing FAQ rich results from 7 May 2026. The line now
says so and cites both pages. Ruled out: citing only the 2023 post (true of 2023, false of today).

**After:** «Google no longer shows it as a rich result: in August 2023 it limited FAQ rich results to "well-known,
authoritative government and health websites" ([Search Central blog, 8 August 2023](…)), and from 7 May 2026 it
stopped showing them at all (Search Central changelog, [8 May 2026](…) and [15 June 2026](…)); all read on
9 December 2026.»

**Critic** (RULE_Critic.md; a fresh-context subagent given the sentences and the saved sources, not my reasoning):
no P1. Quotes verbatim, dates and anchors matched.

- P3 #1, measured: «stopped» rested on the May entry's future tense. Fixed: the June 15 entry is cited too.
- P3 #2, inferred: the next sentence, «because Google reads one per page», no longer gives a live reason. Out of this
  lane's scope («nothing else in the README»). Left for the PM.
- P3 #3, inferred: «helps any consumer of structured data» has no source. Out of scope for the same reason. Left for
  the PM.

## 3. Ready to go public

- **gitleaks 8.30.1 over every ref:** `gitleaks git --log-opts=--all --redact`, at 01:03 CST: 10 commits scanned, «no
  leaks found», exit 0 read directly. Red in the same window: in a throwaway clone, a `github-pat` decoy was committed
  and then deleted in a later commit; the same command found it (rule `github-pat`, exit 1). So the scan reaches
  history, not only the tree. The clone was removed.
- **Tree:** all 48 tracked files scanned (Python, not grep) for e-mail addresses, `/Users` paths, client and personal
  names, phone numbers. Found:
  - `hello [at] example.com`: a reserved domain, kept.
  - `tel:+50422223333` in `tests/fixtures/booking-urls.json`: a well-formed Tegucigalpa landline that may ring someone.
    Replaced with `tel:+12025550123` (the NANP 555-0100 to 0199 range is reserved for fiction). Jest 33/33 and PHPUnit
    41/41 green; both red (exit 1) with `javascript:alert(2)` in that slot; restored.
- **For Luis, not done here (reserved or not this lane's):**
  1. Every commit's author and committer e-mail is `luis [at] grafica.group`. It becomes public with the flip. Changing
     it means rewriting history and force-pushing, which is irreversible; that is his call.
  2. The CI artefact `e2e-artifacts` carries `storage-states/admin.json`, the login cookies of the throwaway wp-env
     site. On a public repository, artefacts can be downloaded by signed-in GitHub users for 14 days. The site no
     longer exists after the run, but the PM may want the workflow to stop uploading that folder.
  3. `reports/` names internal process identifiers (PM numbers, plan rows, commission numbers). No personal data.
  4. Branch `c2271-probe` stays on the remote. Its commit c80b170 is also on main (fast-forward), so main's history
     holds one red e2e run. README line 156 («the e2e suite have no standing provoked red») is now arguably
     out of date. Left as found: the line is out of scope.

Method failure: my first «visitor» context was not a visitor. In this runner, `browser.newContext()` inherits the
admin storage state, and only the screenshot's admin bar showed it. A logged-out comparison I believed I had run had
not run; the test now asserts the login state. Also, one gitleaks exit status was first read through `tail`.
PARA: none — the report lives in the vip-blocks repository, reports/; no client or project folder in PARA is touched by this lane
SEAL sha256=bb886cf311506ece3b9ce5c13af9c7321cb4e7e292d02578bff9849dd39e2589 bytes=9078 — over every byte above this line, the newline before it included
