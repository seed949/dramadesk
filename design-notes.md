# DramaDesk — design notes (Clairvoyance rebuild, 10 Dec 2026)

How the app code is structured, what was found in the design review, and which
alternatives were considered and rejected. The page looks and behaves exactly as
before; only the internal design changed.

## Design review findings (design-review funnel + 17 red flags)

1. **Repetition + information leakage — the Continuity Checker re-knew the
   character sheet** (`drama-data.js`, fixed). Every outfit/height/hair rule
   hard-coded the locked strings a second time ("light blue denim jacket…",
   "175 cm", "long black hair past her shoulders"), so a sheet change would
   silently leave the checker checking the old values. The checker now derives
   expected values from `CHARACTERS` itself.
2. **Repetition — the checker was 15 near-identical if-branches**
   (`drama-data.js`, fixed). Each rule repeated the same match → `add(...)` →
   fix shape. The rules are now one table (`SENTENCE_RULES`): forbidden-phrase
   rows are data, bespoke rows (relationships, heights, ages, self-identification)
   are single functions, and one engine runs them in the same order.
3. **Conjoined methods — `applyFix` re-ran the checker twice**
   (`script.js`, fixed). `checkFix` → `previewFix` → `checkContinuity`, then
   `applyFix` ran `checkContinuity` again and re-found the same finding.
   `checkFix` now returns the finding and `applyFix` reuses it; the draft
   cannot change in between.
4. **Repetition — scene lookup written twice** (`script.js`, fixed).
   `updateSceneField` and `updateDialogueLine` each had the preview/scene
   ternary; both now use `findScene(sceneId)`.
5. **Repetition — deep copy written seven times** (`script.js`, fixed).
   `JSON.parse(JSON.stringify(...))` appeared in `getState` (×5),
   `runContinuityCheck` and `previewFix`; all go through `App.deepCopy`.
6. **Repetition — double work in two actions** (fixed). `site-actions.js`
   `getBeatLibraryAction` called `getState()` twice; `bridge/bridge-actions.js`
   `check_continuity` built the default draft twice.
7. **Repetition across repos — `runtime/` is byte-identical in both sites**
   (kept deliberately, see D1). It is the upstream agent runtime, not app code.
8. **Repetition across repos — `site.js` mount machinery is ~90% identical**
   (kept deliberately, see D2). The per-site parts were already parameters
   (`GREETING`, `DIALOGS`, `reviewDetails`); the twin relationship is now
   written in both files' headers and in the READMEs.
9. **Repetition across repos — the 5 test stub files are identical in both
   repos** (kept; see D2). Node tests must run standalone per repo.

No other flags fired: names pass the isolation test, comments are interface
docs (what + why) written before the methods, errors are refused with
`{ok: false, reason, field}` and change nothing, and no `catch` ignores an
error.

## Design-it-twice decisions

### D1 — the duplicated `runtime/` folder

- **A (chosen): keep two verbatim copies + a sync rule in both READMEs.**
  Each repo stays self-contained and works with no cross-origin dependency;
  an upstream update is one copy into both repos. Cost: drift risk, now
  guarded by the written rule.
- **B (rejected): dedupe by hosting the runtime once and importing it
  cross-origin.** One source of truth, but both live sites would hard-depend
  on a third repo's availability, the runtime's relative paths
  (`sandbox-worker.js`, manifest, network) would have to become absolute, and
  the hackathon entry would no longer be self-contained per repo. The task
  also forbids rewriting upstream internals.
- Verified: the two `runtime/` trees are byte-identical (`diff -r` clean).

### D2 — the duplicated `site.js` mount machinery (and test stubs)

- **A (chosen): keep per-repo copies, parameterised as they already are.**
  `GREETING`, `DIALOGS` and `reviewDetails()` are the per-site surface; the
  rest is shared machinery with a twin note in both headers. Same reasoning
  as D1: separate repos, no cross-origin dependency, live URLs unchanged.
- **B (rejected): one shared mount module imported cross-origin, taking the
  page object as a parameter.** Cleaner in theory, but it would make each
  site depend on the other repo at load time and the mount's `import
  "./script.js"` (same-URL page object sharing) would have to become
  injection. Same rejection for the test stubs: Node tests must run
  standalone per repo.
- **C (rejected): merge both sites into one repo with a shared folder.**
  Would change the live URLs both sites already link to each other with,
  days before the deadline.

### D3 — the checker's structure (`drama-data.js`)

- **A (chosen): rules as a data table + one engine.** Pattern rows are data
  (`pattern`, `expected`, `suggestion`, `replacement` as functions of the
  character); bespoke rows are functions with the same
  `(sentence, character, target) → finding | null` shape; the engine runs
  rows in table order per character. Adding a rule is one row.
- **B (rejected): keep the branch-per-character if-chain.** Familiar, but
  every new rule repeats the match/add/fix shape and every locked string is
  copied a second time — the two flags this rebuild was asked to fix.
- **C (rejected): one function per rule.** Fifteen shallow functions sharing
  the same plumbing — classitis; the table already gives each rule one row.
- Verified: a 29-case differential harness (all rules, multi-character
  sentences, draft-text forms, clean Episode 9) produces byte-identical
  output before and after; the 29 unit tests pass.

### D4 — the preview/check/apply fix flow (`script.js`)

- **A (chosen): `checkFix` returns the finding; `applyFix` reuses it.**
  One checker run per apply instead of three, with the same refusal
  behaviour. The finding travels inside the already-internal `checkFix`
  result, so no public shape changes.
- **B (rejected): leave the triple check.** Each method independently
  re-verifying looks safer, but the draft cannot change between the checks
  (single-threaded, no awaits in between), so the re-checks prove nothing
  and the duplicated find is a second owner of "which finding is this".

### D5 — the community component: extract the checker vs. badge-only (11 Dec 2026)

- **A (chosen): extract the checker as a standalone generic module
  (`community/continuity-checker.js`) + demo page + badge, and rewire
  `drama-data.js` to delegate to it.** The component is the production
  checker, not a copy: one engine, proved by differential tests (same
  findings on DramaDesk's sheet and Episode 9 draft). Any site can drop the
  file in with its own cast; the demo page lets visitors try it with no key.
- **B (rejected): a badge that calls DramaDesk's live bridge action
  cross-origin.** Depends on this site being up, needs the consent-card flow
  for a read, and is not reusable offline. A file is strictly more reusable
  than a live dependency.
- **C (rejected): keep the checker DramaDesk-only and ship only the badge
  snippet.** Cheaper, but the badge would advertise a capability nobody else
  can use — the "Potential Impact" criterion counts tools actually shared
  with the community, not links.
- Verified: 11 component tests + 29 studio tests, all passing after the
  rewire; one deliberate behaviour change (relationship claims are now
  checked against the sheet, so true statements pass — the old fixed-phrase
  rule flagged "Nadia is the cousin of Sinta" even though cousin is
  symmetric; no existing test covered it).

## Verification

```shell
node --test "tests/*.test.mjs"   # 29 tests, all passing
node --test "community/*.test.mjs"   # 11 tests, all passing (component + differential)
node --check drama-data.js script.js site.js site-actions.js bridge/bridge-actions.js
```
