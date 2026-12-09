# Commission 2273 · vip-blocks: the README's two unsourced lines and CI's login artefact, settled before it goes public

From 09/12/2026 01:16 to 01:22 CST. Claude Code headless in vip-blocks, Opus 5.5, on PM 12.09.02. Plan row 15.

## 0. Premise

- C2271's lane had exited: no `claude -p` process for Commission 2271 was running at 07:16Z. The only vip-blocks
  process was this one.
- After `git fetch`, HEAD = origin/main = 7d3cd59. Its own run, 48248960284, was success.

## 1. The two README sentences (a)

As read at 7d3cd59, `README.md:104` and `README.md:110`:

- «The JSON-LD is valid schema and helps any consumer of structured data.»
- «A page with two FAQ blocks gets one `FAQPage`, built from the first block's questions, because Google reads one per
  page; merging them is a possible next step.»

Decision: **cut, not sourced**, for both clauses. No primary source can attest «any consumer». A Google page on «one
per page» would give a reason that no longer applies, because Google stopped showing FAQ rich results from 7 May 2026
(the lines just above cite this). Ruled out: citing schema.org, because it sets no per-page limit. No web source was read
today, because nothing was cited.

**Critic** (RULE_Critic.md; a Sonnet subagent in a fresh context, given the diff and the code, not my reasoning):

- no P1.
- P2, measured: «valid schema» claims a validator run that nobody made. **Applied:** «a well-formed schema.org
  `FAQPage`», which matches what `Faq_Schema::build` (inc/class-faq-schema.php:38-62) emits.
- P3, measured: «the first block's questions» is loose. In `src/faq/render.php:50-51`, the block that claims the slot is
  the first one whose `build()` returns a schema, so a block with no complete pair does not claim it. **Applied:** «the
  first block that has a complete question and answer».
- P3: the code comment at `inc/class-faq-schema.php:11` still says «Google reads one FAQPage per page». **Not touched:**
  this lane covers the README only. It is left for the PM.

Read back, `README.md:104` and `:110` now:

- «The JSON-LD is a well-formed schema.org `FAQPage`.»
- «A page with two FAQ blocks gets one `FAQPage`, built from the first block that has a complete question and answer;
  merging them is a possible next step.»

A residual found in my own read-back: a block with its `schema` attribute off also does not claim the slot
(`render.php:49`). The sentence leaves this out. It is true for the default attribute, and I did not lengthen it further.

## 2. CI's login artefact (b)

As read: `.github/workflows/ci.yml:90` uploaded `path: artifacts/`. Under `@wordpress/scripts`' Playwright config,
`artifacts/` holds:

- `storage-states/admin.json`, the admin login, from `STORAGE_STATE_PATH`.
- `test-results/`: on failure, the screenshots, videos and `trace.zip`.
- `screenshots/`, from `tests/e2e/blocks.spec.js`.

Change: the upload paths are now `artifacts/screenshots/` and `artifacts/test-results/`, with
`!artifacts/test-results/**/trace.zip` excluded. The trace is excluded because a Playwright trace records the browser
context, cookies included, so narrowing the paths alone would still publish the login on any failed run. Cost: no
traces for CI failures. Screenshots and the first-retry video stay. The YAML parses (Ruby) to the three paths.

- **Red:** the artefact of run 48248960284 (7d3cd59), listed by file name only, nothing extracted: 9 screenshots and
  `storage-states/admin.json`.
- **Green:** the artefact of run 48250832378 (9592e77), listed the same way: the same 9 screenshots. No entry names
  storage, trace or `.json`.
- **Not exercised:** the `trace.zip` exclusion. No test failed, so no trace was written. It is unproven until a red e2e run.
- Existing artefacts were left to expire; none were deleted. Seven from earlier runs are unexpired, and the API puts
  all of them on 23/12, the last at 07:08Z. I listed the contents of only one (48248960284), so «they carry
  `admin.json`» holds for that one and is inferred for the other six.

## 3. gitleaks over all refs (c)

- **Green:** `gitleaks git --log-opts=--all --redact .` (8.30.1) at 07:17Z: 12 commits, «no leaks found», exit 0
  read directly.
- **Red, same window:** in a throwaway clone (hooks off), a random `ghp_` decoy was committed, then removed in a later
  commit, and the tree was checked clean. The same command found 1 leak, exit 1 read directly. The clone was removed,
  and its absence was checked.
- The commit's own pre-commit hook (gitleaks) passed.

## 4. Close

- Commit 9592e77 was pushed to main. HEAD = origin/main = 9592e77.
- Its run was found with `gh run list --commit 9592e77…`: 48250832378, push.
- `gh run view 48250832378 --exit-status`: exit 0, read directly. All 5 jobs show success: Playwright e2e, PHPUnit
  8.2 and 8.4, JS lint/Jest/build, PHPCS.
- Not touched: the commit author address, branch `c2271-probe` and its run, and visibility. No force-push, no history
  rewrite.

## 5. Open, for the PM or Luis

1. Visibility waits on Luis's yes.
2. The commit e-mail `luis [at] grafica.group` (his morning round).
3. The seven older artefacts expire on their own on 23/12 by 07:08Z. They can only be removed sooner by deleting
   them, which is irreversible and his call.
4. The code comment at `inc/class-faq-schema.php:11`.
5. README line 156 («no standing provoked red») stays as C2271 left it.

Method failure: my red for the gitleaks plant printed «leaks found: 1» and exit 1, but the line naming the rule did not
come through my grep. So this run shows that a leak was caught, not that it was `github-pat`. I also first planned to
narrow the paths to `test-results/` without excluding traces. Only re-reading the base config's
`trace: 'retain-on-failure'` against the cookies showed that this would have left the login in any failed run's
artefact. And the exclusion I added stays untested, because nothing failed.
PARA: none — the report lives in the vip-blocks repository, reports/; no client or project folder in PARA is touched by this lane

Deposit bytes above this line: 6056 · sha256 above this line: 3181e13a1f1d9821de9db2f9c68934bcd48cce3c939bac920088c74c485c2ce4
