# Commission 2315 · vip-blocks: the open items its last deposits left, carried to completion

| Field | Value |
|---|---|
| Session | 09/12/2026 11:41 to 11:51 CST. Claude Code headless (`claude -p`), Sonnet 5.5, on PM 12.09.08. Plan row 15.3. |
| Commits | `7a75e79` (code comment), `aa11e8c` (README and workflow step name), all on `Grafica-Group/vip-blocks` main, pushed. Branch `control/e2e-red` at `7fdc0ff`, pushed, never merged. |
| Reserved acts | none crossed: visibility, the commit author address, the older artefacts, C2254's Worker and its red branch not touched. No force-push, no history rewrite, nothing deleted. |

## 0. Premise

Read at 11:41 CST (`date`): after `git fetch`, HEAD = origin/main = `452290a`, tree clean. Its run, 48251498403, was
success. `bin/lanes` was first read at 11:41 through `head -30`, so I saw 29 of 56 rows, ending at C2273; the claim «no lane
on this repository» rested on a cut list. I read it again, whole, unpiped, exit 0, at 11:57 (61 lanes, 8 running):
by working directory (`lsof`, no command lines printed) the only running process in this repository was this lane's
own, C2315; the others sit in `grafica-website`, `gestion` and `_scratch`. `git log origin/main` shows only this lane's
commits since the premise, and every push of mine was a fast-forward. C2271 and C2273 read ENDED with exit 0; C2254 reads NO-WRAPPER and was not touched.
Premise held, but established at 11:57, not at the start; the C2313 lane (portfolio review, in `_scratch`) was
running from 11:40 and may have read this repository meanwhile; I did not check what it read.

Open items taken from C2273's report, section 5, and its pointer:

| Item | Reversible, in the repository | Done here |
|---|---|---|
| The comment at `inc/class-faq-schema.php:11` says «Google reads one FAQPage per page» | yes | yes, section 1 |
| README line 156, «the e2e suite have no standing provoked red» | yes | yes, section 2 |
| The `trace.zip` exclusion in `ci.yml` never exercised | yes, with a red e2e run | yes, section 2 |
| Visibility; the author address; the seven older artefacts that expire on 23/12 | no, Luis's | no |

## 1. The code comment

Before: «Builds schema.org FAQPage data. Google reads one FAQPage per page, so the first FAQ block on a request claims it
and later ones render without it.» The README already says Google stopped showing FAQ rich results from 7 May 2026, so
the stated reason no longer held. After: «A request prints one FAQPage: the first FAQ block that has schema on and a
complete question and answer claims it, and later ones render without it. Merging them is not done.» That matches
`src/faq/render.php:49-51` (the `schema` attribute, a non-null `build()`, then `claim()`) and `Faq_Schema::claim`.

- **The first red did not fail.** I took the docblock's first sentence, left it without a closing period, and ran
  `vendor/bin/phpcs inc/class-faq-schema.php`: exit 0. So PHPCS does not read that sentence, and a green on the new
  wording would have meant nothing.
- **Red, aimed at what PHPCS reads:** the docblock text removed: exit 1, `Generic.Commenting.DocComment.Empty` at line 10.
- **Green:** the real wording: PHPCS exit 0, PHPUnit exit 0 (41 tests, 78 assertions).
- What this does not prove: that the sentence is true. No tool reads a comment's meaning. I checked it against the code by reading.

## 2. e2e: the standing red, and the artefact upload read on it

Branch `control/e2e-red`, commit `7fdc0ff`: one test in `tests/e2e/blocks.spec.js` that opens `/` and asserts `1` is `2`.
Its run, 48364968846: failure, and by job only the Playwright e2e job failed; PHPCS, both PHPUnit jobs and the JS job
succeeded. Main's run on `7a75e79`, 48364972652, was success.

The artefact of the red run (`e2e-artifacts`, 1,440,687 bytes), downloaded and listed by file name, nothing extracted to
disk: 16 entries. Nine screenshots; the failed test's directory with `test-failed-1.png` and `error-context.md`, and for
the retries the same, one with `video.webm`. No entry ends in `trace.zip`, none is named `admin.json`, none sits under
`storage-states/`. The base config (`@wordpress/scripts`) sets `trace: 'retain-on-failure'`, `screenshot:
'only-on-failure'` and `video: 'on-first-retry'`: the screenshot and the video are in the artefact, so the failure
produced its artefacts, and the trace, which the same config records on the same failure, is the one missing.

- What this proves: the exclusion `!artifacts/test-results/**/trace.zip` works on a real failure, and the login is not uploaded.
- What it does not prove: that a `trace.zip` would have been there without the exclusion. I did not run that, because
  the artefact would have carried the login of a throwaway site. The inference rests on the config.
- README: the provoked reds are now four, with this branch as the e2e one; line 156 now names ESLint, Stylelint and the
  build check only. The step in `ci.yml` was called «Upload screenshots and traces» and is now «Upload screenshots and
  test results». The YAML parses (Ruby) and the step name reads back.
- Cost: the repository now shows two red branches on purpose, `control/phpcs-red` and `control/e2e-red`, plus `c2271-probe`.

## 3. gitleaks over all refs

`gitleaks git --redact --log-opts="--all" .` (8.30.1), exit read directly, no pipe: 17 commits, no leaks, exit 0. Refs:
`main`, `control/phpcs-red`, `control/e2e-red`, `c2271-probe` and their `origin/` copies.
Red, same window: in a throwaway clone (hooks off), a `ghp_` decoy built at runtime was committed and removed in a later
commit, the tree checked to hold no decoy, and the same command gave exit 1, 1 leak, rule `github-pat`, file `decoy.txt`
(read from the JSON report, so the rule is named this time). The clone was removed and its absence checked. The
pre-commit hook ran on each commit: no leaks.

## 4. CI after the last push

`aa11e8c`: run 48365877653 found with `gh run list --commit`; `gh run watch --exit-status` exit 0 and `gh run view
--exit-status` exit 0, read directly; all five jobs success. The CI run of this report's own commit is read in the gestion pointer.

## 5. Open, not done, for the PM or Luis

1. Visibility waits on Luis's yes.
2. The commit address `luis [at] grafica.group` on every commit.
3. The seven older artefacts of earlier runs expire on 23/12; deleting them sooner is irreversible.
4. `c2271-probe` and now `control/e2e-red` stay on the remote. Deleting a branch was not in this commission.
5. README line 110 left out the `schema`-off case that C2273 found and the new comment names; it now reads «the first
   block that has schema on and a complete question and answer» (`README.md`, same push as this report).
6. Prettier reports `README.md` (it did before this session too; CI does not run it). Left.

Method failure: my first red for the comment was aimed at a sentence PHPCS does not read, and it passed; only reading
exit 0 where I expected 1 showed it. Two status reads went through `tail` and I read them with zsh's `pipestatus`, not
unpiped. I proved the trace exclusion works but not the thing it excludes: no trace was seen to be written, only
inferred from the config. The lanes read of the premise was first cut by `head -30` and its status read through that pipe; the full read came 16
minutes in. `git rev-parse --short HEAD origin/main` failed with «Needed a single revision», the quirk CLAUDE.md names. A
shell line of mine to count commits was malformed (its exit and the scan's own count were still read), and my check for
addresses printed 4 plain ones in the other report, and I shipped it before reading that.
PARA: none — the report lives in the vip-blocks repository, reports/; no client or project folder in PARA is touched by this lane

Deposit bytes above this line: 7769 · sha256 above this line: d630282b7a9b9863d63775606a277f16b2f8c39f23daeb4ee2979d06e28e6760
