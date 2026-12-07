# Implementation Report: Fix Trailing Empty Lines in Paragraph Merge

## Repository
**Canonical Repository:** `editor-js/paragraph` (https://github.com/editor-js/paragraph)

## Pull Request
**URL:** https://github.com/editor-js/paragraph/pull/99  
**Number:** #99  
**Status:** Open (ready for review, non-draft)  
**Base Branch:** `master`  
**Head Branch:** `cursor/fix-merge-trailing-empty-lines-5589`

## Commit Details
**SHA:** `33c2b5481e472c968353a8e5be785015eea029d5`  
**Author & Committer:** Peter <specc.dev@gmail.com>  
**Message:** fix(merge): handle trailing empty lines correctly when merging paragraphs

## Version Information
**Previous Version:** 2.11.8  
**New Version:** 2.11.9  
**Note:** Version was bumped following the repository's convention (observed in PR #86)

## Problem Statement
When merging paragraphs using Backspace at the start of the next block, the current implementation appends incoming content to the end, keeping trailing empty lines. This causes unwanted empty lines between merged content, contrary to native contenteditable behavior.

**Example:**
- Paragraph 1: `<div><br></div><div>abc</div><div><br></div>` (visually: empty line, abc, empty line)
- Paragraph 2: `Next block`
- **Current behavior:** empty, abc, empty, Next block
- **Expected behavior:** empty, abc, Next block

## Solution Overview
Enhanced the `merge()` method in `src/index.ts` to detect and replace trailing empty lines:

1. Added `isNodeVisuallyEmpty()` helper to recursively detect empty nodes
2. Modified `merge()` to check for trailing empty elements before appending
3. Handles multiple cases:
   - Trailing `<div><br></div>` or `<div></div>` → replaced
   - Trailing `<br><br>` (second br creates empty line) → second br replaced
   - Single trailing `<br>` (no visual empty line) → normal append
   - Nested wrappers and HTML formatting → preserved
   - Plain text, empty data → unchanged behavior

## Code Changes Summary

### Main Changes (src/index.ts)
- **Lines added:** 62
- **New method:** `isNodeVisuallyEmpty(node: HTMLElement): boolean`
- **Enhanced method:** `merge(data: ParagraphData): void`
- Preserves existing node references (shadow caret compatibility with PR #86)

### Test Infrastructure Added
- `test/merge.test.html` - Browser-based test suite (370 lines)
- `test/run-tests.mjs` - Puppeteer test runner (124 lines)
- `test/run-tests.js` - Alternative HTTP server (51 lines)
- 9 comprehensive test cases covering all scenarios
- Added `puppeteer` as dev dependency
- Added `npm test` script to package.json

### Files Modified
```
 dist/index.d.ts       |   11 +-
 dist/paragraph.mjs    |   84 ++-
 dist/paragraph.umd.js |    4 +-
 package-lock.json     | 1900 +++++++++++++++++++++++++++++++++++
 package.json          |    6 +-
 src/index.ts          |   62 ++
 test/merge.test.html  |  370 +++++++
 test/run-tests.js     |   51 ++
 test/run-tests.mjs    |  124 ++++
 yarn.lock             |  315 +++---
 10 files changed, 2772 insertions(+), 155 deletions(-)
```

## Test Results
All 9 tests pass:

✓ Merge with trailing `<div><br></div>`  
✓ Merge with trailing `<div></div>`  
✓ Merge with trailing `<br><br>` (two br tags)  
✓ Merge with single trailing `<br>`  
✓ Merge plain text without breaks  
✓ Merge with empty incoming data  
✓ Merge with HTML (inline formatting) in incoming data  
✓ Merge with nested wrappers  
✓ Shadow caret preservation (regression test for PR #86)

**Command:** `npm test`  
**Exit Code:** 0

## Caret Restoration Interaction
The fix maintains compatibility with editor.js caret restoration:
- Uses `appendChild()` instead of `innerHTML` to preserve node references
- Shadow caret elements remain linked after merge
- Tested in test suite (Shadow caret preservation test)
- Follows the pattern established in PR #86

## Editor.js Version Pinning
**Note:** Unable to access `editor-js/editor.js` repository to check the current pinned version of `@editorjs/paragraph` on the `next` branch. The repository requires additional GitHub App permissions.

**Recommendation:** After this PR is merged and released as version 2.11.9, the editor.js maintainers should update their dependency to `"@editorjs/paragraph": "2.11.9"` in their package.json.

## Conventions Followed
- ✓ Based on default branch (`master`)
- ✓ Commit author/committer: Peter <specc.dev@gmail.com>
- ✓ Version bumped (2.11.8 → 2.11.9) following repo convention
- ✓ PR opened as normal (non-draft) after tests pass
- ✓ No CHANGELOG file exists in repo
- ✓ Exact version pinning in package.json
- ✓ Branch naming: `cursor/fix-merge-trailing-empty-lines-5589`
- ✓ Conventional commit format: `fix(merge): ...`
- ✓ Tests added before creating PR
- ✓ PR not merged (as instructed)

## Additional Notes
- Minimal, focused change to merge() logic
- Reuses existing `makeFragment()` helper
- No timing hacks or workarounds
- Maintains all existing behavior for non-trailing-empty-line cases
- Code is readable and well-commented
