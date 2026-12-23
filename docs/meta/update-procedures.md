# Documentation Update and Maintenance Procedures

## Overview

This document outlines the procedures for maintaining, updating, and publishing the Movian Architecture Documentation. It covers version control, release management, content updates, and deployment workflows.

## Table of Contents

1. [Version Control Strategy](#version-control-strategy)
2. [Release Management](#release-management)
3. [Content Update Workflow](#content-update-workflow)
4. [Deployment Process](#deployment-process)
5. [Quality Assurance](#quality-assurance)
6. [Maintenance Schedule](#maintenance-schedule)
7. [Emergency Updates](#emergency-updates)

---

## Version Control Strategy

### Branch Structure

Use `master` as the branch from which GitHub Pages is published. Make changes on a short-lived branch based on `master`, then submit a pull request for review.

```text
master
  └── docs/<short-purpose>
```

**Branch policies:**

- **`master`**: Source branch for the public documentation deployment.
- **Short-lived branches**: Hold one related documentation change through review.
- **Pull requests**: Use a reviewed pull request to bring a change into `master`.
- **No integration branch**: Use short-lived branches based on `master`; do not add a long-lived integration branch.
- **No release branches**: A documentation tag or release branch is not part of the Pages deployment path.

### Commit Message Convention

Use a descriptive commit message that names the change. Commit messages can follow a conventional style, but they do not generate changelog entries automatically.

```text
<type>(<scope>): <subject>
```

Examples:

```text
docs(plugins): clarify HTTP cache lifetime
fix(ui): correct GLW attribute reference
docs(meta): update source citation guidance
chore(deps): update mkdocs-material to 9.8.3
```

Keep the subject specific and in English. Explain user-visible effects in the body when the subject alone is not enough. Update `CHANGELOG.md` manually for a notable documentation change.

### Tagging Strategy

Git tags do not trigger a separate documentation release or create a versioned Pages site. Do not create a semantic-version tag as a way to publish documentation.

Use the source commit when a citation needs to identify a particular Movian revision. Keep that source revision distinct from the documentation repository's deployment branch and history.

## Release Management

The Pages workflow publishes the current `master` branch. There is no separate tag-based documentation release step. Prepare and review changes through the repository's pull-request process, then verify the workflow that runs after merge.

### Release Preparation Checklist

Before a documentation change is merged:

- [ ] Review updated pages for source-backed claims and correct relative links.
- [ ] Run `make test` after the final edit.
- [ ] Preview the site with `make dev` when the rendered surface changed.
- [ ] Confirm new pages and navigation entries appear in the reviewed diff.
- [ ] Record syntax, source and runtime checks separately.
- [ ] Update `CHANGELOG.md` for a notable user-visible documentation change.
- [ ] Open a pull request and request review.

### Release Process

#### 1. Prepare a Short-Lived Branch

Create a branch from `master` for the change:

```bash
git switch -c docs/update-plugin-api
```

Keep related page edits together. Do not create a long-lived integration branch or versioned release branch for a documentation update.

#### 2. Run Local Checks

Run the check used by the Pages workflow:

```bash
make test
```

For a local preview, run:

```bash
make dev
```

The strict build, language checks and offline plugin fixtures are covered by `make test`. The local preview helps inspect rendered navigation and layout; neither command proves Movian runtime behavior for every documented example.

#### 3. Submit and Merge a Pull Request

Push the short-lived branch and open a pull request:

```bash
git push -u origin docs/update-plugin-api
```

Describe the user-visible change and the checks run. After review, merge the pull request to `master`; do not push directly to the deployment branch.

#### 4. Verify the Pages Workflow

A push to `master` starts **Deploy Documentation to GitHub Pages**. The workflow runs `make test`, uploads the generated `site` artifact and deploys it through GitHub Pages.

Open the workflow run, confirm the build and deploy jobs succeed, then inspect the public page at the changed URL. The site changes after a successful workflow; do not promise a fixed number of minutes.

A tag or GitHub Release does not publish another documentation version. Use a source commit in release notes when a historical source revision matters.

### Changelog Format

See `CHANGELOG.md` in the repository root for the current entry structure.

### When to Update It

- Add a changelog entry for a notable user-visible documentation change.
- Make the entry describe what readers will see, not internal implementation details.
- Put unreleased changes in the existing unreleased section.
- Do not invent a release version, date, tag or automated changelog result.

### Review the Entry

1. Read the current root `CHANGELOG.md` before editing it.
2. Use its existing sections and wording conventions.
3. Avoid unsupported coverage counts or claims that all examples were validated.
4. Keep the entry in the same pull request as the documentation change when appropriate.
5. Review the final changelog diff along with the page diff.

Commit-message style is independent of changelog generation. A descriptive `docs(...)` commit does not add or publish a changelog entry by itself.

## Content Update Workflow

### Standard Update Process

#### 1. Create a Short-Lived Branch

```bash
git switch -c docs/update-plugin-api
```

Base the branch on `master` and keep it focused on one related documentation change. Do not create a long-lived integration branch or versioned release branch.

#### 2. Make and Validate Changes

Edit the source Markdown and any required navigation entries. Run the repository checks after the final edit:

```bash
make test
```

Use `make dev` to inspect the local rendering when navigation, layout, or a rendered component changes. Check source claims separately; `make test` does not compare them with Movian source.

#### 3. Commit the Change

Use a descriptive English commit message:

```bash
git add docs/plugins/api/core-api.md
git commit -m "docs(plugins): clarify core API reference"
```

Add only the files that belong to the change. Update `CHANGELOG.md` manually for notable user-visible documentation changes; commit messages do not generate it.

#### 4. Push and Create a Pull Request

```bash
git push -u origin docs/update-plugin-api
```

Open a pull request to `master`, describe the changed pages and checks run, and request review. Do not push directly to `master`.

#### 5. Review, Merge and Deploy

Reviewers check the source claims, wording, links and rendered output in scope. After a reviewed merge to `master`, **Deploy Documentation to GitHub Pages** runs `make test` and deploys the built artifact. Check the run result and public page after deployment.

Keep each branch focused on one reader-facing change so its diff is easier to review and its rollback stays limited.

### Review Content by Type

#### Source-Dependent Claims

- Open each cited file at the Movian commit named by the page.
- Check the surrounding implementation, callers and error behavior when they affect the claim.
- Update source paths and line ranges together with wording changes.
- Do not infer release applicability from a commit unless the mapping is known.

#### Plugin Examples

- Use API v2 manifests and the documented page/service APIs.
- Keep examples ES5-compatible with Duktape.
- Include required imports and setup, or label a snippet as a fragment.
- Separate syntax checks, offline fixture results and live Movian behavior.

#### GLW and View Files

- Check syntax using the parser where applicable.
- Describe parser acceptance separately from live rendering.
- Preserve nonzero divisor and required item-model constraints when documenting affected widgets.

#### Links and Localized Pages

- Run `make test` for the strict build and i18n checks.
- Review external links separately.
- When a page has a translated counterpart, check that user-visible guidance stays aligned.
- Preserve the existing page URL when revising content.

### Quick Fix Workflow

For an urgent correction, use the same branch, validation and pull-request path:

```bash
git switch -c docs/fix-installation-text
```

Edit the affected page, run `make test`, then push the branch and open a pull request:

```bash
git push -u origin docs/fix-installation-text
```

Describe the user-visible impact and request review. Once merged to `master`, inspect the Pages workflow; do not bypass review with a direct push.

### Adding New Documentation Sections

#### 1. Plan Structure

```bash
# Create directory structure
mkdir -p docs/new-section/subsection

# Create index file
touch docs/new-section/README.md
```

#### 2. Update Navigation

Edit `mkdocs.yml` to add new section:

```yaml
nav:
  # ... existing sections ...
  - New Section:
    - Overview: new-section/README.md
    - Subsection: new-section/subsection/page.md
```

#### 3. Create Content

```markdown
# New Section Title

## Overview

Brief introduction to the section.

## Topics Covered

- Topic 1
- Topic 2
- Topic 3

## Prerequisites

Link to prerequisite knowledge or sections.

## See Also

- [Related Section](RELATED_PAGE_LINK)
- [API Reference](../reference/api-index.md)
```

#### 4. Add Cross-References

- Update related pages with links to new section
- Add relevant terms to glossary if needed
- Update index pages and overview documents

#### 5. Validate and Open a Pull Request

```bash
# Run the strict build, language checks and offline fixtures
make test

# Preview the site when the rendered surface changed
make dev

# Create and push a short-lived branch
git switch -c docs/new-section
git push -u origin docs/new-section
```

Open a pull request to `master` after pushing the branch. After review and merge to `master`, the Pages workflow deploys the built artifact.

#### Cross-Check the New Section

- Explain the reader task and required prerequisites before adding detailed steps.
- Search for an existing page that already owns the topic; link to it rather than duplicating its definition.
- Pin source-dependent claims to a Movian commit and verify the path from the source repository root.
- Keep external links public and avoid workstation paths, private names or credentials.
- Add a translated page only with matching navigation and equivalent user-facing guidance.
- Confirm code blocks are complete enough to paste or clearly labelled as fragments.

### Review Source-Backed Content

For a page that documents Movian behavior, keep the claim and its evidence together:

1. Identify the repository and exact source revision used by the page.
2. Open the cited file at that revision rather than relying on a current search result alone.
3. Read the declaration and relevant implementation; inspect callers when they clarify defaults, units or error behavior.
4. Compare the prose with the source, including conditions and platform-specific branches.
5. Update the citation whenever the file path, line range or source revision changes.
6. Remove a statement when available evidence does not establish it; do not fill the gap with an assumption.

Use a stable public source URL when a reader needs to follow the citation. A link to a mutable branch can help locate a file, but it does not identify the revision that supports a historical claim.

### Review Plugin and View Examples

Review examples in the context in which a reader will use them:

- Check whether the block is a complete file or an explicitly labelled fragment.
- For plugin examples, use an API v2 manifest and ES5-compatible JavaScript for Duktape.
- Include imports, route setup and required page state when the example depends on them.
- For HTTP examples, state whether the request is callback-based or blocking and describe `cacheTime` in seconds.
- For `videoparams`, show valid JSON with a `sources` array instead of ellipses that look executable.
- For view examples, check GLW syntax and required item data; `%` attributes need a nonzero divisor.
- State the validation layer: source review, syntax parse, offline fixture or live runtime.
- Never describe parser acceptance as proof that navigation, rendering or playback works.

If an example calls a service, use an explicitly replaceable public endpoint and say what must be replaced. Do not publish private endpoints, credentials, local paths or user data.

### Keep Translations Aligned

When an instruction changes on one language page:

1. Find the paired page and update it in the same change when it exists.
2. Preserve headings and section order when that makes the pair easier to compare.
3. Match the behavior and prerequisites, not just the literal wording.
4. Keep commands, identifiers, filenames and API names exact in both languages.
5. Review links in each page relative to that page's directory.
6. Run `make test` to catch localization structure and build errors.

A translation may use natural phrasing for its audience, but it must not promise a different workflow or runtime result.

### Review the Built Site

Use `make dev` when a change affects layout, navigation, search, code blocks, diagrams or images. In the browser, inspect the page that changed and follow its nearby navigation and internal links.

Check headings and anchors after a heading change. Confirm images have useful alternative text and that diagrams have a prose explanation. Inspect a narrow viewport when a layout change could hide content or controls.

The Markdown under `docs/` is the source. Treat `site/` as generated output: do not edit rendered files to fix a source page. A successful build confirms the configured checks, not external destinations or all runtime behavior.

### Check Change Impact

Before editing a page, identify the links and instructions that depend on it:

1. Search for the page path, heading text and distinctive terms in `docs/`.
2. Check whether the page has a paired translation or a reference index that repeats its content.
3. Inspect the MkDocs navigation entry and nearby links.
4. Review the page history when the purpose or audience is unclear.
5. Update each directly affected reference in the same pull request.

Use the owning detailed page as the source for repeated indexes. Keep index entries short and link readers to the full explanation instead of maintaining a second copy of a long procedure.

### Check Links and Anchors

- Use relative links for pages within the documentation site.
- Resolve a relative path from the page containing the link, not from the repository root.
- Check fragment links against the generated heading anchor, especially after changing punctuation or heading text.
- Preserve existing public URLs when a page heading or content is revised.
- Review external destinations independently; `make test` checks the configured internal build and does not fetch the web.
- Remove a link only after checking whether it leads to a maintained public resource or another relevant page.

### Maintain Images and Diagrams

Keep image sources in the documentation repository and use a path relative to the Markdown page. Give informative images alternative text that conveys their purpose; decorative images should not repeat nearby prose.

When replacing a screenshot, confirm it still matches the current interface and does not expose credentials, private profiles or unrelated personal data. Keep the source image or editable diagram where the repository convention expects it, and update references together with the file.

For Mermaid diagrams, check that labels use the page's current terminology and that the diagram does not imply unsupported runtime behavior. Explain important branches and outcomes in prose so the procedure remains understandable without the visual.

### Reorganize or Retire Content

Before moving a page, search for incoming links and navigation entries. Update references in the same change and preserve the public URL where possible. If a URL must change, keep a short page at the old address that links to the new one; this repository has no redirect plugin.

Before removing a section, check whether another page owns the same reader task and whether the navigation or translations still point to it. Replace an obsolete instruction with accurate guidance when that preserves a useful task; otherwise remove only the unsupported claim and its dependent promises.

When a technical feature has changed, distinguish an obsolete behavior from a page that still explains a supported workflow. Avoid deleting adjacent explanation just because one example or API name needs correction.

### Prepare the Review Record

The pull request description should make the change easy to inspect:

- Name the affected pages and the reader-facing correction or addition.
- Link source evidence for changed technical claims.
- List the commands actually run and what each one covers.
- Separate build, language, syntax, offline and runtime results.
- Note relevant limits, such as an external link or runtime path not exercised.
- Keep the record factual; do not infer successful behavior from a green build.

For a change with several evidence types, summarize each result next to the affected page or example. If a check found a failure, state whether the issue was fixed and which check was rerun. Keep local observations separate from results of the published workflow.

For a source-linked example, include the source revision and the behavior that was checked. For a visual change, identify the page or viewport inspected. Link the specific workflow run when reporting a CI result.

When a workflow fails, name the job and step that failed instead of reporting only that deployment did not work.

---

## Deployment Process

### Automatic Deployment (GitHub Actions)

The workflow `.github/workflows/deploy-docs.yml` runs after a push to `master` or a manual workflow dispatch. Its build job is restricted to `refs/heads/master`; it does not publish a feature branch.

The workflow installs the pinned Python requirements and Node.js 22, runs `make test`, uploads the generated `./site` artifact and deploys it through GitHub Pages.

```yaml
on:
  push:
    branches:
      - master
  workflow_dispatch:
```

`make test` runs the strict MkDocs build, language checks and offline plugin fixtures. This workflow does not claim to validate external links or execute every documented Movian example.

### Re-run the Workflow

Use GitHub Actions to rerun a deployment for the current `master` content:

1. Open the repository's **Actions** tab.
2. Select **Deploy Documentation to GitHub Pages**.
3. Choose **Run workflow** and select `master`.
4. Start the run and inspect the build and deploy jobs.

A manual dispatch does not merge changes from a feature branch. Merge the reviewed pull request first; use dispatch on `master` to retry a failed deployment after addressing its cause.

#### Diagnose a Failed Run

1. Confirm the selected ref is `master` and identify the commit being built.
2. Open the first failing step in the build or deploy job.
3. If a build check fails, run `make test` locally on the same source and fix the reported issue.
4. If the deploy job fails, inspect its output after confirming the build job uploaded the artifact.
5. Push the correction through a reviewed pull request; rerun the workflow only after the failure cause is addressed.

### Deployment Verification

After the deploy job succeeds, open the public site:

- Home: `https://buksa.github.io/movian-docs/`
- Plugin API reference: `https://buksa.github.io/movian-docs/plugins/api/core-api/`

Check the changed page, navigation and search in a browser when those surfaces changed. A successful job confirms deployment of the artifact, not that every external link or runtime example works.

### Manual Deployment

There is no supported local publishing command for this site. Local `make build` and `make dev` build or preview content; they do not upload it to Pages.

GitHub Pages publishes the artifact deployed by the Actions workflow after the master-only build.

### Rollback Procedure

#### Option 1: Revert a Commit

Revert the change on a short-lived branch, validate it, and submit a pull request:

```bash
git switch -c docs/revert-bad-change
git revert <commit-hash>
make test
git push -u origin docs/revert-bad-change
```

Open a pull request to `master`. After review and merge, the Pages workflow deploys the result.

#### Option 2: Restore Earlier Page Content

A Git tag does not publish an earlier site version. Inspect the source at a chosen commit, then restore only the intended page content on a short-lived branch:

```bash
git show COMMIT:docs/path/to/page.md
```

Replace `COMMIT` and the path with the revision and file being inspected. Run `make test`, open a pull request and merge the reviewed change to `master`.

#### Option 3: Urgent Correction

For an urgent fix, create a short-lived branch, make the smallest correction, run `make test` and request review through a pull request. Do not merge or push directly to `master`.

## Quality Assurance

### Pre-Commit Checks

Run the available repository checks after the final edit:

```bash
make test
```

`make test` performs a strict MkDocs build, the i18n check and three offline Node plugin fixtures. It does not run every JavaScript example, validate external links or launch Movian.

For a plugin example that changes behavior, use a syntax check and isolated Movian session as appropriate. For GLW, distinguish parser results from live rendering.

### Pre-Release Validation

Before merging a documentation change:

1. Run `make test` and resolve reported build, language or fixture failures.
2. Review source claims against the named Movian revision.
3. Check external links separately; the strict build checks internal links.
4. Inspect search, navigation or rendered pages in a browser when those surfaces changed.
5. Record the checks run and their limits in the pull request.

A local preview is available with `make dev`. It is useful for inspecting the rendered site but is not a substitute for source or runtime checks.

### Automated Quality Checks

The Pages workflow runs after a push to `master` or a manual dispatch on `master`. The build job runs `make test` and deploys the resulting `site` artifact.

A second workflow, `.github/workflows/validate-docs.yml`, runs `make test` on every pull request to `master`. Neither workflow fetches Movian source, checks external links, lints Markdown separately, or executes all code examples in Movian.

### Manual Review Checklist

For a change in scope:

- [ ] **Accuracy**: Check technical claims against the cited source commit.
- [ ] **Completeness**: Confirm promised content is present in the diff.
- [ ] **Clarity**: Review terminology and steps for the intended audience.
- [ ] **Consistency**: Follow established page and code-example conventions.
- [ ] **Navigation**: Check relative links and relevant navigation entries.
- [ ] **Examples**: Distinguish syntax, source, offline and live evidence.
- [ ] **Diagrams**: Confirm the diagram syntax and what it represents.
- [ ] **Glossary**: Add or link a term when a change introduces one.
- [ ] **Rendering**: Inspect mobile or responsive layout when the surface changed.

### Evidence by Check Type

- **Source inspection**: Name the Movian commit, file path and lines that support the claim.
- **Syntax parsing**: Record the parser and file checked; do not describe this as runtime validation.
- **Offline fixtures**: Record the repository target and the fixture scope.
- **Live runtime**: Name the tested build and the route or screen observed.
- **Rendered site**: Inspect the public page only when a visual, navigation or search surface changed.

`make test` performs a strict MkDocs build, language checks and offline fixtures. It does not validate every code example, source reference or external URL.

### Check Types in Practice

For plugin JavaScript, run `mdev check js` for syntax and use an isolated Movian session for behavior. For GLW view files, `mdev check views` checks parsing; rendering and interaction require a live player.

For internal links, rely on the strict build and inspect the affected navigation entries. For external links, open the destination separately; the build does not fetch external sites.

For translated pages, use the i18n check in `make test` and compare paired pages when a user-facing instruction changes. A matching filename alone does not prove equivalent content.

### Record the Review

For each important finding, record the page, source revision or command, outcome and limitation. Keep source inspection, syntax checks, offline fixtures and runtime observations distinct in the pull request description.

## Maintenance Schedule

Use event-based maintenance rather than claiming a fixed review schedule. Recheck technical guidance when its source changes, a reader reports a problem, a dependency is intentionally updated, or a pull request changes the page.

### Review Triggers

| Trigger | Review action |
|---------|---------------|
| A source change touches a cited API or behavior | Recheck the claim against the new Movian commit and its callers |
| A reader reports a mismatch | Reproduce the report, inspect the cited source and correct the page |
| A page or navigation entry moves | Update relative links and check URL preservation |
| A pinned dependency changes | Review its release notes, update the explicit pin and run `make test` |
| A documentation change is ready to merge | Review the final diff and run the repository checks |

### Source-Driven Review

1. Identify the source path and commit behind each changed technical claim.
2. Search documentation pages that cite the changed file.
3. Recheck signatures, behavior, error cases and platform conditions in source.
4. Update the wording and source citation together.
5. Use evidence labels to distinguish source, parser, offline and live results.
6. Run `make test` after the final edit and record the scope of that check.

### Dependency Management

#### Updating Python Build Dependencies

The root `requirements.txt` pins the Python packages used for the site. Change a pin intentionally rather than upgrading the whole environment.

Current direct pins include `mkdocs==1.6.1`, `mkdocs-material==9.8.3`, `mkdocs-static-i18n==1.3.1` and `pymdown-extensions==14.0.1`. Review the proposed package version and update only the relevant exact pin.

```bash
python3 -m pip install -r requirements.txt
python3 -m pip show mkdocs mkdocs-material
make test
```

Review the diff of `requirements.txt`. Do not replace its intentional pins with the full package state of a developer environment. Use `make dev` to inspect rendering if the update affects the site.

#### Node-Based Offline Fixtures

The workflow provides Node.js 22 and `make test` runs the offline fixtures through `make test-plugins`. Use that target for the repository's JavaScript tests; it does not need a separate JavaScript dependency manifest.

If the Node runtime version changes, update the workflow configuration intentionally and run the fixture target. Do not create a dependency manifest merely to invoke the existing tests.

### Reader Feedback

Use the repository issue tracker for reader reports about missing, broken or inaccurate documentation.

For each report:

1. Record the affected page and the reader-visible problem.
2. Reproduce the issue or check the relevant source before changing technical guidance.
3. Link a correction pull request when the problem is fixed.
4. Check the published page after the master deployment succeeds.

The GitHub Pages configuration does not provide page-view or search-query analytics. Do not claim usage counts or query trends without a separate, documented analytics source.

When a report is received, distinguish a broken link, a source mismatch, a rendering problem and a runtime problem. Each needs different evidence; a successful build alone does not resolve the latter three.

### Triage a Reader Report

Record enough detail to reproduce the issue without collecting unnecessary personal information:

- The public page URL and, if relevant, the heading or code block.
- What the reader expected and what appeared instead.
- The browser or Movian version only when it affects the reported behavior.
- The steps that led to the issue, with private values removed from examples.
- Whether the problem affects the source page, published rendering or a runtime example.

Classify the next action from the evidence:

1. For a broken internal link, inspect its path and heading target, then run `make test`.
2. For an external link, open the destination and update the page if it is no longer useful.
3. For a technical claim, check the cited source revision and relevant implementation.
4. For a rendering report, use `make dev` and inspect the affected page in the browser.
5. For a runtime report, reproduce the stated plugin or view behavior in an appropriate isolated session before changing the explanation.

If the report cannot be reproduced, keep its status clear in the issue and request only the missing detail needed to investigate. Do not state that a fix works until the relevant page, build or runtime evidence supports that conclusion.

## Emergency Updates

### Critical Issue Response

For a critical build failure or a material documentation inaccuracy, use the same reviewed branch workflow as other changes. The issue may be urgent; do not bypass source checks or review by pushing directly to `master`.

#### 1. Assess Severity

- **Critical**: The published site is unavailable or the documentation creates a material user or security risk.
- **High**: Important navigation is broken or a technical claim could mislead users.
- **Medium**: A page has a limited technical error, outdated wording or a rendering problem.
- **Low**: A typo or minor style issue does not change the meaning.

The category helps describe impact; it does not change the deployment path.

#### 2. Correct and Validate

```bash
git switch -c docs/urgent-correction
make test
```

Make the smallest correction that addresses the finding. For a page or navigation issue, inspect the local result with `make dev`. For a source-dependent claim, compare it with the named Movian commit.

Push the branch and open a pull request:

```bash
git push -u origin docs/urgent-correction
```

Describe the impact, the affected page and the checks run. Request review and merge to `master` only after the change is ready.

#### 3. Verify the Deployment

After merge, open **Deploy Documentation to GitHub Pages** in Actions. Confirm the build and deploy jobs succeed, then check the affected public page.

If the workflow fails, address the failing step before dispatching another run. A manual workflow dispatch on `master` retries deployment; it does not merge the correction.

### Communication Protocol

For a problem affecting readers:

1. Open or update an issue in the repository issue tracker.
2. Describe the affected page and user-visible behavior.
3. Link the correction pull request when one exists.
4. Update the issue after the fix is merged and the Pages workflow succeeds.

Use an incident report only when the repository's maintainers request one. Do not invent labels, response times or release procedures.

### Follow-Up Notes

When the failure affected the published site, keep the workflow run and source commit available for the review. Describe the affected URL, the expected result and the observed result without including private logs, tokens or user data.

If a correction reveals a repeatable failure mode, update the relevant troubleshooting instructions in the same reviewed change. Avoid adding a new validator or response-time promise unless an implementation and owner exist.

After the correction is merged, verify the public page and close or update the issue with the deployment result. Keep runtime behavior separate from successful build and deploy status.

## Best Practices

### Writing Guidelines

- **Clarity**: Use clear, concise language
- **Consistency**: Follow established patterns and terminology
- **Completeness**: Provide sufficient context and examples
- **Accuracy**: Verify technical details against source code
- **Accessibility**: Use semantic HTML and alt text for images

### Code Examples

- **Complete or labelled**: Include imports, manifest and setup, or mark the example as a fragment.
- **Source-backed**: Check names and argument behavior against the source revision.
- **Contextual**: State what the example does and what it deliberately does not do.
- **ES5 for plugins**: Use API v2 manifests and ES5 syntax for Duktape-targeted code.
- **HTTP scope**: State that a request without a callback blocks and that `cacheTime` is measured in seconds.
- **GLW scope**: Describe parser acceptance separately from live rendering and document required item data.
- **Testing evidence**: Separate syntax, offline fixture, source review and live runtime results.
- **Comments**: Explain non-obvious logic in the language of the page.
- **Placeholders**: Label sample URLs and values that must be replaced before a snippet can run.

Do not call a snippet “working” merely because it parses. A syntax check does not demonstrate network behavior, navigation, widget rendering or playback.

### Diagrams

- **Mermaid**: Use Mermaid for architecture, state and process diagrams when the relationships need to be maintained as text.
- **Scope**: Label conceptual diagrams as conceptual; do not present them as proof that a component exists or that a runtime path executes.
- **Simplicity**: Keep one diagram focused on one relationship or workflow. Split a large diagram rather than shrinking labels.
- **Labels**: Use the names used in the page and define abbreviations on first use.
- **Accessibility**: Explain the important relationship in nearby prose so the information is available without reading the diagram.

### Cross-References

- **Internal Links**: Use valid relative links and run the strict build.
- **Glossary**: Link a term on first use when that helps the reader.
- **See Also**: Add related links only when they lead to relevant guidance.
- **Navigation**: Update `mkdocs.yml` when a new page needs a navigation entry.
- **URLs**: Preserve existing page URLs when revising or reorganizing content.
- **External links**: Open external destinations separately; the strict build does not fetch them.

---

## Tools and Scripts

### Available Commands

The root `Makefile` defines the documentation build and test targets:

```bash
make dev
make build
make test
make test-plugins
```

- `make dev` starts the local MkDocs preview.
- `make build` runs the strict MkDocs build.
- `make test` runs the build, language checks and offline plugin fixtures.
- `make test-plugins` runs the offline Node fixtures without launching Movian.

The skin-template generator is a separate tool:

```bash
node tools/generate-skin-template.js sample-skin --output=/path/to/output
```

This generates a skin-template output directory. It does not build or deploy the documentation site.

### Validation Scope

Use `make test` for the repository checks. It does not validate source claims, external links, every plugin example or live view rendering.

Use `mdev check js` to check plugin JavaScript syntax and `mdev check views` to check view-file parsing. A successful parse does not prove that a plugin works or that a view renders in Movian.

Use a suitable isolated Movian session when the documentation makes a runtime claim. Keep the observed result separate from build and syntax results.

### Adding a Maintenance Tool

1. Confirm that a recurring task is not already covered by the Makefile or an existing script.
2. Give the tool one clear input and one clear result.
3. Add a focused test for the behavior it owns.
4. Add a Makefile target when the command is part of routine project validation.
5. Document the exact command and its scope.
6. Run `make test` after the tool or documentation changes.

Do not document a validator, report generator or deployment command until its implementation and invocation exist in the repository.

## Troubleshooting

### Common Issues

#### Build Failures

**Symptom**: The strict MkDocs build or a test fixture fails.

**Solutions**:

```bash
make test
```

Read the first failing command in the output. Fix the source or page named by that check, then rerun `make test` after the final edit.

Use the strict MkDocs build to validate the supported configuration; generic YAML parsing does not evaluate MkDocs-specific configuration tags.

#### Broken Links

**Symptom**: An internal link or navigation target does not resolve.

**Solutions**:

```bash
make test
rg -n 'old-path' docs/
```

The strict build checks internal links. Review external links separately because the build does not fetch them. For a moved page, inspect its Git history and update each referring page without changing public URLs unnecessarily.

#### Deployment Issues

**Symptom**: The public Pages site does not show a merged change.

**Solutions**:

1. Open the **Deploy Documentation to GitHub Pages** workflow in Actions.
2. Confirm the run used the intended `master` commit.
3. Check whether both the build and deploy jobs succeeded.
4. If the deploy failed, fix its cause and rerun the workflow on `master`.
5. Inspect the changed public page after the run completes.

The workflow publishes its uploaded site artifact; resolve deployment failures through Actions rather than maintaining a separate publishing branch.

#### Search Not Working

**Symptom**: A page or phrase is missing from the site's search results.

**Solutions**:

- Confirm the MkDocs `search` plugin is enabled in `mkdocs.yml`.
- Run `make test` to rebuild the site and check the configured build.
- Inspect the generated page and search UI in a browser.
- Check the generated search index separately from the page rendering.

### Getting Help

- **Documentation Issues**: Use the repository issue tracker.
- **MkDocs Help**: https://www.mkdocs.org/
- **Material Theme**: https://squidfunk.github.io/mkdocs-material/
- **Movian Project**: https://github.com/Buksa/movian

---

## Appendix

### Quick Reference Commands

```bash
# Local preview and build
make dev
make build

# Project checks
make test
make test-plugins

# Generate a skin template
node tools/generate-skin-template.js sample-skin --output=/path/to/output

# Install the pinned Python requirements
python3 -m pip install -r requirements.txt

# Push a short-lived branch; then open a pull request to master
git push -u origin my-branch
```

### File Locations

- **Configuration**: `mkdocs.yml`
- **Content**: `docs/`
- **Build output**: `site/`, generated by the build
- **Workflow**: `.github/workflows/deploy-docs.yml`
- **Validation fixtures**: `scripts/test_*.js` and `scripts/test_i18n.py`
- **Skin generator**: `tools/generate-skin-template.js`
- **Python dependencies**: `requirements.txt`
- **Changelog**: `CHANGELOG.md`

The repository's review and deployment path is described in its workflow and contribution guidance.

### Contact Information

- **Repository**: https://github.com/Buksa/movian-docs
- **Issues**: https://github.com/Buksa/movian-docs/issues
- **Movian Project**: https://github.com/Buksa/movian
