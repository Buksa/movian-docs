# Source Code References

## Overview

This guide explains how to cite Movian source files and manually verify that a documentation claim matches the named source revision. Source paths are relative to the Movian repository root.

## Reference Format Standards

### File References

All source code references should follow these standardized formats:

#### Format 1: Simple File Reference
```markdown
See `src/ui/glw/glw_view.c` for implementation details.
```

#### Format 2: File Reference with Line Numbers
```markdown
Source Reference: src/ecmascript/es_io.c:289-315
```

#### Format 3: Inline Code with File Path
```markdown
The `src/plugins.c` file handles plugin loading.
```

### Supported File Extensions

Common source-reference file types include:
- `.c` - C source files
- `.h` - C header files
- `.js` - JavaScript files
- `.view` - GLW view files

## Reference Validation

Source references are checked by opening the Movian source at the revision named by the page. The documentation build does not validate source paths or line numbers.

### Manual Source Check

1. Identify the Movian commit that the documentation claim is based on.
2. Resolve the source path from the Movian repository root; do not add a `movian/` prefix.
3. Confirm the file exists at that commit and that its capitalization matches.
4. Open the cited lines and read enough surrounding code to understand the behavior.
5. Check relevant callers or definitions when the claim describes an API contract.
6. Compare the wording with the implementation, including error and boundary behavior.
7. Update the citation and prose together when the implementation or behavior changes.
8. Run the documentation checks after the edit; do not treat them as source-reference validation.
9. Check conditional compilation and platform branches before making a claim that applies to every build.
10. When an API has an ECMAScript wrapper and a native implementation, cite both layers if the prose covers both.
11. Do not publish workstation paths; use repository-relative paths and public commit links.

For a local Movian checkout, these command templates inspect a pinned source revision:

```bash
git show COMMIT:src/ecmascript/es_io.c
git blame -L 289,315 COMMIT -- src/ecmascript/es_io.c
```

Replace `COMMIT` and the path with the source revision and file being checked. `git show` reads the file at that revision; `git blame` helps locate the history of the selected lines. Neither command decides whether documentation describes the code correctly.

### Comparing Revisions

To see whether the implementation changed between two known commits, compare only the cited file:

```bash
git diff OLD_COMMIT..NEW_COMMIT -- src/ecmascript/es_io.c
```

Replace both commit placeholders and the source path with values from the review. A diff shows changed text; read the surrounding code at the new commit before deciding whether the documentation claim needs to change.

When a file was renamed, check its history at the source revision before substituting a new path. Matching file names alone do not prove that two files implement the same behavior.

### What `make test` Covers

The documentation repository's `make test` target runs a strict MkDocs build, language checks and offline Node fixtures. It checks the documentation build and those fixtures, not whether a Movian source citation exists or supports a claim.

Check a source reference manually even when `make test` succeeds. Conversely, a source reference may be correct while the documentation build reports an unrelated broken page link or language mismatch; resolve each failure in its own scope.

If the documentation claim names a release, check the release-to-commit mapping as well as the implementation. A commit identifier alone does not establish that the same behavior exists in every release.

### Record a Reference

Keep evidence adjacent to the claim or in the page's reference section:

```markdown
**Source Reference**: `src/ecmascript/es_io.c:289-295`
**Source revision**: `08cbfc5fd`
**Claim supported**: The native request handler accepts only HTTP and HTTPS URLs.
```

The path is relative to the Movian repository root. A short commit identifier is useful only when it resolves unambiguously in that repository; use a full commit identifier when a short prefix is ambiguous.

Use a pinned GitHub source URL when readers need to open the cited lines in a browser. Link to the public `Buksa/movian` repository and the exact commit; do not link to `master` when the wording depends on a particular revision.

A line range should be narrow enough to show the relevant implementation without making a reader infer which expression matters. If a statement summarizes behavior spread across multiple functions, cite each relevant function or explain the connection in prose.

## Tracking Source Changes

### Source Revision

Use a source commit, not an invented documentation version, to identify the implementation behind an API or behavior claim. A release label is appropriate only when the source revision is known to be part of that release.

For a public source link, pin the repository and commit in the URL rather than linking only to a moving branch:

```text
https://github.com/Buksa/movian/blob/08cbfc5fd/src/ecmascript/es_io.c#L289
```

Update the commit when the documentation is intentionally checked against a newer source revision. If a page describes behavior that spans multiple source revisions, name each revision and explain the scope.

### Detecting Relevant Changes

There is no source-reference report to run. When a code change affects a documented claim, identify pages that cite the changed file and review those claims against the new implementation.

From the documentation repository, search for a cited path:

```bash
rg -n 'src/ecmascript/es_io.c' docs/
```

This search finds text references; it does not verify files or behavior. Follow it by opening each claim's source path at the revision that the page names.

### Updating Source Claims

1. Find the relevant source path and claim in the documentation.
2. Read the code at the old cited revision and at the revision being documented.
3. Decide whether the behavior changed, or only the line location changed.
4. Update the prose, source path, line range and commit together.
5. Remove a citation if the source no longer supports the claim.
6. Run `make test` to check the documentation build and configured offline fixtures.
7. Recheck the final source link manually after the final edit.

### Version Tracking

Do not use a Movian version number as a substitute for a source revision. Keep compatibility wording only when a release-to-commit mapping supports it; otherwise identify the checked commit and state the behavior that revision establishes.

## Reference Patterns

### Common Reference Patterns

#### Pattern 1: API Documentation

```markdown
**Function**: `http.request()`

**Source Reference**: `src/ecmascript/es_io.c:289-315`

**Source revision**: `08cbfc5fd`
```

The source range identifies the native HTTP request handler. The ECMAScript wrapper and option behavior may be implemented in `res/ecmascript/modules/movian/http.js`; cite that file separately when documenting wrapper behavior.

#### Pattern 2: Architecture Documentation

The GLW rendering engine is implemented in `src/ui/glw/glw.c` and coordinates with `src/ui/glw/glw_renderer.c` for rendering operations. Cite the relevant source revision when describing a specific implementation detail.

#### Pattern 3: Component Analysis

A component page can identify its source files without claiming that line numbers are permanent:

```markdown
## View File Parser

**Source files at the cited revision:**
- `src/ui/glw/glw_view_parser.c` - View-file parser implementation
- `src/ui/glw/glw_view_lexer.c` - View-file lexical analysis
- `src/ui/glw/glw_view_attrib.c` - Attribute processing
```

Include exact line ranges when the prose discusses a particular function or code block. Recheck all paths and ranges at the named revision before updating the page.

### Generated and Macro-Driven Code

When behavior comes from generated code, cite the generator and generated output separately if both are relevant.

For UI macros, cite the definition and a representative invocation; a parser reference alone does not establish how a particular skin uses the macro.

For conditional compilation, cite the condition selecting the implementation as well as the implementation itself when the claim applies to only one platform.

### Best Practices

1. **Be specific**: Cite a symbol or a small line range for a specific behavior.
2. **Use repository-relative paths**: Start at the root of the Movian source tree, for example `src/plugins.c`.
3. **Group related references**: Keep related source files together, but connect each citation to the claim it supports.
4. **Recheck on source changes**: Review references when an implementation change touches the cited behavior.
5. **Document assumptions**: Label inference separately and state what source evidence is missing.
6. **Use a pinned revision**: A moving branch may have different code from the revision that supports the page.
7. **Avoid stale line numbers**: If a range has moved, update it or cite the symbol without an obsolete range.
8. **Link to related APIs**: Cross-link plugin APIs and GLW references where they help readers follow the implementation.

## Integration with Documentation Workflow

### During Documentation Creation

1. Verify the claim against the relevant Movian source revision.
2. Add a repository-relative path next to the claim.
3. Include line numbers only when they help locate a specific implementation.
4. State whether the claim is a source fact, an inference, or a runtime observation.
5. Mark code snippets as complete examples or fragments.
6. Run `make test` for the documentation build and offline plugin fixtures.

### During Documentation Updates

1. Search for citations to the changed source path in `docs/`.
2. Open each cited file at the revision being documented.
3. Confirm whether the behavior changed, not just the line numbers.
4. Update references and affected prose in the same change.
5. Recheck internal links with the strict MkDocs build.
6. Review external GitHub source links separately; the build does not fetch them.

### During Code Reviews

1. Confirm every new path is relative to the Movian repository root.
2. Open the cited source revision and verify the relevant lines.
3. Check that claims do not imply more than the source shows.
4. Distinguish parser results from live rendering and source inspection from runtime tests.
5. Confirm `make test` passed for the documentation repository.
6. Note any source behavior that still requires a runtime test.

### Review Evidence

For a source-dependent change, record the source commit, the cited path and the claim checked. For a behavior claim, also state whether evidence came from source inspection, a parser check, an offline fixture or a live Movian session.

If a runtime test was not relevant or could not be run, describe the evidence that is available and avoid wording that implies the runtime result was observed.

## CI and Commit Workflow

### Current Documentation Workflow

The Pages workflow runs `make test` for changes published from `master`. It builds the documentation site, checks language files and runs the offline plugin fixtures.

The workflow does not check out a Movian source tree and does not validate source paths, line ranges or documented behavior. Those references remain a manual review task.

### Before Committing

Run the repository's documented checks from the documentation repository:

```bash
make test
```

If the change also includes a plugin example, use the relevant syntax and isolated runtime checks for that example. Do not treat the offline fixtures as tests of arbitrary examples in the documentation.

## Maintenance Schedule

### Review Triggers

| Trigger | Reference review |
|---------|------------------|
| A source-dependent documentation claim is added | Check its path, lines and source commit |
| A source change touches a cited function or file | Recheck the related claims and callers |
| A documentation page moves | Update repository-relative links and citations |
| A pull request changes technical guidance | Review the source revision and run `make test` |
| A reader reports a mismatch | Reproduce it against the cited source and correct the claim |

### Review Procedure

1. Search the changed paths for documentation references.
2. Open the relevant files at the source commit used by the page.
3. Check whether each line citation still points to the described behavior.
4. Update the source revision or explain why the older revision remains relevant.
5. Record remaining uncertainty with the project's evidence labels.

## Troubleshooting

### Common Issues

#### Issue: Source File Not Found at the Cited Revision

Confirm the path is relative to the Movian repository root and check the commit named by the page. A file that exists on the current branch may not exist at an older commit.

Search the source tree at the cited revision or inspect its file list. Do not replace the path with a similarly named current file until you verify that it implements the documented behavior.

#### Issue: Line Range No Longer Matches

Open the file at the cited commit, find the relevant function, and update the line range to the lines that support the claim. If only line positions moved, keep the wording unchanged and update the citation; if behavior changed, update both.

#### Issue: `make test` Passes but a Source Citation Is Wrong

`make test` checks the documentation build, language files and offline fixtures. It does not inspect Movian source references. Correct the citation by manually comparing it with the named source revision.

#### Issue: Source Revision Is Unclear

Use the source commit recorded alongside the claim. If none is recorded, identify the intended commit before asserting version-specific behavior. Avoid guessing from a line number or a branch name.

## Reference Records

Store the source path and revision next to the claim instead of relying on a separate generated database. A detached list of references can drift from the prose and conceal which claim a citation supports.

### Keeping Records With Claims

Use this small Markdown record when several claims in one page need an explicit source list:

```markdown
| Claim | Source path and lines | Source commit |
|---|---|---|
| HTTP URL validation | `src/ecmascript/es_io.c:289-295` | `08cbfc5fd` |
| Plugin loading | `src/plugins.c` | `<commit>` |
```

Replace `<commit>` with the revision actually checked. Add metadata only when a maintained tool and process define what it means and keep it current.

A source list is a reading aid, not an automated validation database. Open each cited file at the listed revision and compare it with the adjacent prose.

## Future Enhancements

### Proposing a Tooling Change

This page describes manual source-reference checks. A proposal to automate any part of the work should identify the exact checks, source revision input and failure behavior before adding a script.

If a validator is implemented, include its code, a focused test, a documented command and an update to the CI workflow in the same reviewed change. Do not report validator output or coverage numbers until that tool exists and has been run.

Keep `make test` as the documentation repository check; source-reference automation would need to supplement it rather than imply that the current build verifies external Movian source.

---

**Related documents:**
- [Accuracy Tracking](accuracy-tracking.md)
- [Documentation Standards](documentation-standards.md)
- [Testing Guide](../tests/README.md)

