# Deployment Guide

## Overview

This guide covers the complete deployment process for the Movian Architecture Documentation, including initial setup, continuous deployment, version management, and troubleshooting.

## Table of Contents

1. [Initial Setup](#initial-setup)
2. [GitHub Pages Configuration](#github-pages-configuration)
3. [Continuous Deployment](#continuous-deployment)
4. [Version Management](#version-management)
5. [Manual Deployment](#manual-deployment)
6. [Deployment Verification](#deployment-verification)
7. [Troubleshooting](#troubleshooting)

---

## Initial Setup

### Prerequisites

Before deploying the documentation, ensure you have:

- **Git repository** on GitHub
- **Python 3.11**
- **Node.js 22 or later**
- **Make**
- **Git** and access to a fork for opening a pull request
- **GitHub Pages** configured to use GitHub Actions

### Local Environment Setup

```bash
# Clone the repository
git clone https://github.com/Buksa/movian-docs.git
cd movian-docs

# Install the pinned Python dependencies
python3 -m pip install -r requirements.txt

# Verify the tools used by the project checks
python3 --version
node --version
make --version
```

Before preparing a deployment change, run the same checks used by the workflow:

```bash
make test
```

To inspect local rendering while editing, run `make dev`; it serves the site locally and does not publish it.

### Configuration Files

Ensure these files are properly configured:

#### `mkdocs.yml`

Use the repository's root `mkdocs.yml`. It configures the site URL as `https://buksa.github.io/movian-docs/`, the repository URL as `https://github.com/Buksa/movian-docs`, and enables the `i18n` and `search` plugins. Do not replace it with a shortened configuration when building this site.

#### `requirements.txt`

```
mkdocs==1.6.1
mkdocs-material==9.8.3
mkdocs-static-i18n==1.3.1
pymdown-extensions==14.0.1
```

---

## GitHub Pages Configuration

### Step 1: Enable GitHub Pages

1. Navigate to your repository on GitHub
2. Go to **Settings** → **Pages**
3. Under **Source**, select **GitHub Actions**
4. Save the configuration

### Step 2: Verify Workflow Files

Ensure these workflow files exist in `.github/workflows/`:

#### `deploy-docs.yml`

The authoritative workflow is [`.github/workflows/deploy-docs.yml`](https://github.com/Buksa/movian-docs/blob/master/.github/workflows/deploy-docs.yml). The configuration below is the current deployment process:

```yaml
name: Deploy Documentation to GitHub Pages

on:
  push:
    branches:
      - master
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

# Allow only one concurrent deployment
concurrency:
  group: "pages"
  cancel-in-progress: false

jobs:
  build:
    runs-on: ubuntu-latest
    if: github.ref == 'refs/heads/master'

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4
        with:
          fetch-depth: 0

      - name: Set up Python
        uses: actions/setup-python@v5
        with:
          python-version: '3.11'
          cache: 'pip'

      - uses: actions/setup-node@v4
        with:
          node-version: 22

      - name: Install dependencies
        run: |
          pip install --upgrade pip
          pip install -r requirements.txt

      - name: Build and validate documentation
        run: make test

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: ./site

  deploy:
    needs: build
    runs-on: ubuntu-latest

    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}

    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

### Step 3: Initial Deployment

```bash
# Push a feature branch, open a pull request, and merge after review.
git push -u origin my-branch

# Monitor validation and deployment runs
# Visit: https://github.com/Buksa/movian-docs/actions
```

### Step 4: Verify Deployment

After the deployment workflow completes, visit:

```
https://buksa.github.io/movian-docs/
```

---

## Continuous Deployment

### Automatic Deployment Workflow

Every push to the `master` branch triggers automatic deployment:

```mermaid
graph LR
    A[Push to master] --> B[GitHub Actions Triggered]
    B --> C[Install Dependencies]
    C --> D[make test: build, i18n check, plugin fixtures]
    D --> E{Build Success?}
    E -->|Yes| F[Deploy to GitHub Pages]
    E -->|No| G[Fail and Notify]
    F --> H[Site Updated]
```

### Deployment Triggers

Deployment is triggered by:

1. **Push to master**: The published site is rebuilt from `master`.
2. **Manual trigger**: Start the workflow from GitHub Actions on `master`.

### Monitoring Deployments

#### GitHub Actions Dashboard

1. Navigate to **Actions** tab in your repository
2. View **Deploy Documentation to GitHub Pages** workflow
3. Check status of recent runs:
    - ✅ Green checkmark: Successful deployment
    - ❌ Red X: Failed deployment
    - 🟡 Yellow circle: In progress

#### Deployment Logs

To view detailed logs:

1. Click on a workflow run
2. Expand **build** and **deploy** jobs
3. Review step-by-step execution logs
4. Check for errors or warnings

### Deployment Notifications

GitHub Actions notifications follow each person's GitHub account notification preferences. Check those preferences if you need to receive workflow status updates; repository Pages settings do not configure personal notifications.

---

## Version Management

### Semantic Versioning

The Pages workflow publishes one current documentation site from `master`. It does not create a versioned site for each release or tag. The Git history identifies the exact source revision behind a change; use a commit hash when a reproducible historical reference is needed.

The published site is a rolling view of `master`, not a promise that every URL will remain tied to one release. When a report concerns older wording, identify the commit or pull request rather than describing it only as “version 1.1”.

The project does not define a semantic-versioning scheme for the published documentation. Do not label a site release `v1.1.0` or imply that tags select a documentation version unless a separate release process is established.

For a useful revision reference, include the pull request or commit that changed the page. A date can help readers understand when text changed, but it is not a version selector and does not pin the public site to that content.

### Creating Releases

The workflow has no tag trigger. A tag or GitHub Release does not publish a separate version of the documentation. Use the pull-request and `master` workflow for site changes.

#### Step 1: Prepare Release

For a documentation change, update `CHANGELOG.md` when the change is notable, run `make test`, and submit the change through a pull request. The Pages workflow publishes only after the change reaches `master`.

Keep the change description focused on what readers will see. Name changed pages, note any URL-preserving correction, and distinguish source-checked behavior from a live-tested example. Do not promise a release date or separate versioned site.

Before a change is merged, confirm the final page text is included in the reviewed diff. A successful local build checks the documentation site, language consistency, and offline plugin fixtures; it does not validate Movian runtime behavior.

Keep deployment notes and code examples in the same reviewed change as the page they describe. If a change updates a command, path or workflow name, search the rest of the guide for old copies before it is merged.

#### Step 2: Create Tag

Do not create a tag to deploy the documentation. If a maintainer uses a Git tag for a source snapshot, it identifies source history only; it does not create a version selector or alter the published Pages site.

A tag name such as `v1.1.0` has no special meaning to `deploy-docs.yml`. The workflow is triggered by a push to `master` or by a manual workflow dispatch, and the build job runs only when the selected ref is `master`.

When a tag is used for a separate source release, make its purpose clear in the release notes. Do not tell readers that the tag provides an archived documentation website unless that site has actually been configured and deployed.

Readers should be able to distinguish a source snapshot from the site they see at the public Pages URL. Link to the tagged source only for the former; use the live URL for the latter.

#### Step 3: Create GitHub Release

A GitHub Release is not part of the Pages deployment path. Keep release notes distinct from the live site and identify a source commit when the notes refer to historical documentation.

A release entry can link readers to the current documentation URL, but it should not imply that the URL renders the text from the release commit. The live Pages artifact is produced by the workflow from `master`.

If a source release needs documentation notes, refer to the relevant change in `CHANGELOG.md` and include the source commit or pull request. This lets readers distinguish the current site from historical source without inventing versioned Pages URLs.

Do not copy the current site's content into a release note and present it as a snapshot of an earlier commit. If a release must preserve that wording, link to the matching source revision and describe it as source, not a rendered deployment.

### Version-Specific Deployments

The site is built from `master`; there is no separate Pages deployment for older revisions. The workflow's `push` trigger watches `master`, and its build job is restricted to that ref. Workflow dispatch is also available on `master`.

The public site therefore presents one current version at `https://buksa.github.io/movian-docs/`. Do not construct URLs such as `/1.0/` or `/latest/` and claim they are published versions; the workflow uploads the single `./site` artifact.

The source commit can still be inspected without changing the live site. Use that distinction when reviewing an older correction, comparing a page before and after a pull request, or explaining why current rendered text differs from an older source copy.

#### Historical Source Revisions

To inspect the text of a page at a specific commit, use Git history rather than publishing another site. First locate changes to the page:

```bash
git log --oneline -- docs/path/to/page.md
```

Then read the exact version from the commit:

```bash
git show <commit-hash>:docs/path/to/page.md
```

Use a commit hash in review notes or issue reports when the exact wording matters. This keeps the reference tied to the source tree without implying that Pages serves that revision.

A historical source file is not a complete rendered website. Its links and navigation may rely on the surrounding tree at the same commit, so inspect related files from that revision when an older page is being reviewed.

For a larger comparison, first identify the relevant commit, then compare the changed paths against the current tree. Do not use the current site's navigation as evidence that a historical page was published in the same structure.

#### Update `mkdocs.yml` for Versioning

The current configuration has no version provider, and the deployment workflow does not publish version directories. Adding a version selector alone would not make historical content available; a separate, reviewed workflow and publishing design would be required. Keep the current single-site behavior unless that design is changed.

The project requirements do not include Mike, and the Pages workflow uploads `./site` as one artifact. A `provider: mike` setting or a local `mike deploy` command would not change those workflow inputs.

A future versioned-site design would need to specify how versions are generated, kept available, linked and tested, and how existing URLs continue to work. Until such a design is approved and implemented, use Git history for older text and the current Pages URL for the live site.

That work would also need a clear source of truth for each version and a test that each generated site is reachable at its intended path. Adding a UI control or changing only `mkdocs.yml` would not provide those guarantees.

## Manual Deployment

### When to Deploy Manually

- **Workflow rerun**: Use GitHub Actions when a deployment run needs to be repeated after the source on `master` is ready.
- **Branch testing**: Validate a branch locally and through its pull request; the Pages workflow does not publish feature branches.
- **Emergency correction**: Make the correction on a short-lived branch, run the project checks, and submit a pull request. Do not bypass review by pushing directly to `master`.
- **Rollback**: Revert the change on a branch and merge the reviewed pull request; the resulting `master` update triggers a new deployment.

A manual run is for rebuilding the current `master` site, not for publishing unreviewed work. Validate the proposed changes locally before they are merged, then use the normal review path so the deployed commit is visible in Git history.

### Manual Deployment Commands

There is no supported local upload command for this site. `mkdocs gh-deploy` writes to a `gh-pages` branch, while GitHub Pages is configured to deploy the artifact produced by the Actions workflow. Do not use `gh-deploy`, `mike deploy`, or a force-push as a substitute for the workflow.

The local commands below build or preview files on your machine; they do not upload anything to Pages. Publishing happens when the workflow deploys its uploaded artifact after a change reaches `master`.

#### Run the Workflow from GitHub Actions

1. Open the repository's **Actions** tab.
2. Select **Deploy Documentation to GitHub Pages**.
3. Choose **Run workflow** and select `master`.
4. Start the run and inspect its build and deploy jobs.
5. Confirm the run succeeds before checking the public site.

A workflow dispatch on a non-`master` ref does not publish the site: the build job is restricted to `refs/heads/master`. If the run is still executing, wait for both the build and deploy jobs to finish before checking the Pages URL.

Before dispatching a rerun, confirm that the `master` branch contains the intended fix. The workflow does not take the files from a separate feature branch and merge them for you.

Do not dispatch the workflow as a substitute for review. Use it only to rebuild the already-reviewed `master` content or to retry a deployment after its failure cause has been addressed.

The build job installs the pinned Python requirements and Node.js 22, then runs `make test`. That command performs a strict MkDocs build, the language checks and the offline plugin fixtures. If any build step fails, the deploy job does not receive a successful artifact.

After validation, the workflow uploads `./site` and deploys it through GitHub Pages. Its permissions are limited to reading repository contents and writing the Pages artifact and deployment identity; it does not push a generated site commit to `gh-pages`.

#### Read a Workflow Result

Open the run summary and confirm the **build** job succeeded before considering the deployment complete. A green build alone is not enough if the deploy job is still running or failed.

If the build job fails, open its logs and find the first failing step. Check out the same branch locally, run `make test`, and correct the reported source or documentation error before requesting another workflow run.

If the deploy job fails after a successful build, inspect the deploy job logs and the Pages environment status in that run. Do not fix the problem by pushing generated files to another branch; this workflow publishes the uploaded artifact.

A rerun uses the source revision selected for that run. Confirm the run is for `master` and the intended commit before using **Re-run jobs** or dispatching the workflow again.

#### Deploy Specific Version

The Pages site does not deploy tags or older commits as separate versions. To review a historical file without publishing it, use the GitHub source view for the relevant commit or run:

```bash
git show <commit-hash>:docs/path/to/page.md
```

If old documentation must become the current site again, make a reviewed change on a branch and merge it to `master`; do not deploy from a detached tag. The merge triggers a new build of the current site rather than creating a second version.

To restore a file from a prior commit, review the source diff first and bring only the intended content forward. Reverting an entire commit may also undo unrelated documentation changes that were included with it.

### Manual Deployment Workflow

The project workflow has two supported ways to publish the current site: merge a reviewed change to `master`, or manually dispatch the workflow on `master` to rerun that deployment. A local `mkdocs build` or preview is not a publishing action.

The branch push in the example below only creates a remote review branch. It does not publish the site. Open the pull request in GitHub and wait for the review and merge to `master` before expecting the public Pages content to change.

```bash
# 1. Validate the proposed change locally
make test

# 2. Preview the site at http://127.0.0.1:8000
make dev

# 3. Create and push a short-lived branch, then open a pull request
git switch -c docs/my-change
git push -u origin docs/my-change

# 4. Review and merge the pull request to master.
# The push to master starts the Pages workflow.

# 5. Inspect "Deploy Documentation to GitHub Pages" in Actions.
# Confirm both build and deploy jobs succeeded.

# 6. Visit the published site:
# https://buksa.github.io/movian-docs/
```

Afterward, check the page you changed as well as the home page. A successful deployment does not prove that every example behaves correctly in Movian; it confirms that the workflow built and deployed the site artifact.

---

## Deployment Verification

### Automated Verification

After deployment, run automated checks:

```bash
# Check site accessibility
curl -I https://buksa.github.io/movian-docs/

# Check specific pages
curl -I https://buksa.github.io/movian-docs/plugins/api/core-api/

# Validate the documentation locally
make test

# Verify search functionality
curl https://buksa.github.io/movian-docs/search/search_index.json
```

`curl -I` checks the HTTP response headers; it does not confirm that the page contains the intended rendered text. Open the changed page in a browser and inspect its heading and corrected content.

The search-index request checks that the generated index is reachable. It does not test the search interface, so enter a representative query in the published site's search control as a separate check.

For a quick check of a specific page, use its public URL and confirm the expected heading or corrected text is present. If the site still shows older content, first confirm that the successful workflow run deployed the intended `master` commit, then reload without the browser cache.

### Manual Verification Checklist

- [ ] **Homepage loads**: Main page displays correctly
- [ ] **Navigation works**: All menu items accessible
- [ ] **Search functions**: Search returns relevant results
- [ ] **Links work**: Internal links resolve in the strict MkDocs build
- [ ] **Images display**: All images and diagrams visible
- [ ] **Code highlighting**: Syntax highlighting applied
- [ ] **Mobile responsive**: Site works on mobile devices
- [ ] **Dark mode**: Theme switching works
- [ ] **Mermaid diagrams**: Diagrams render correctly
- [ ] **Changed page**: The deployed page contains the expected heading and updated text
- [ ] **Workflow commit**: The successful Actions run corresponds to the merged `master` change

### Performance Verification

```bash
# Measure one request, if timing matters
curl -o /dev/null -sS -w 'Total: %{time_total}s\n' https://buksa.github.io/movian-docs/
```

### Accessibility Verification

- **Keyboard navigation**: Tab through navigation
- **Screen reader**: Test with screen reader software
- **Color contrast**: Verify sufficient contrast ratios
- **Alt text**: Check images have descriptive alt text

---

## Troubleshooting

### Common Deployment Issues

#### Issue: Build Fails

**Symptoms:**

- GitHub Actions shows red X
- Error in build logs

**Solutions:**

```bash
# Run the same strict build and offline checks used by the workflow
make test
```

Read the first failing command in the terminal output or workflow log. The build step runs a strict MkDocs build, then the language checks and offline plugin fixtures; fixing only a warning elsewhere will not make a failing command pass.

If the failure is in a page example, check the example against its stated source and runtime requirements. The MkDocs build does not launch Movian or execute plugin code inside the player.

#### Issue: Site Not Updating

**Symptoms:**

- Deployment succeeds but changes not visible
- Old content still showing

**Solutions:**

```bash
# Clear browser cache
# Ctrl+Shift+R (Windows/Linux) or Cmd+Shift+R (Mac)

# Check GitHub Pages settings
# Settings → Pages → Source should be "GitHub Actions"

# Open the latest "Deploy Documentation to GitHub Pages" run in Actions.
# If necessary, choose "Run workflow" on master and inspect the result.
curl -I https://buksa.github.io/movian-docs/
```

Check the Actions run's branch and commit before assuming the latest change was deployed. A successful run for an earlier `master` commit does not contain a later commit that has not yet reached `master`.

If the latest intended run has a failed deploy job, inspect that job before dispatching another run. Rerunning the same failing source without addressing the cause usually repeats the failure.

#### Issue: 404 Errors

**Symptoms:**

- Some pages return 404
- Links broken after deployment

**Solutions:**

```bash
# Check file paths in mkdocs.yml
# Ensure paths match actual file locations

# Verify case sensitivity
# GitHub Pages is case-sensitive

# Check for renamed/moved files
git log --follow -- docs/path/to/file.md

# Update all references
grep -r "old-path" docs/

# Rebuild with clean slate
rm -rf site/
make test
```

Compare the missing page path against the navigation and links in `mkdocs.yml`, then rerun the strict build. The build reports unresolved internal links and missing navigation files before the workflow uploads the site.

#### Issue: Search Not Working

**Symptoms:**

- Search returns no results
- Search index not loading

**Solutions:**

```bash
# Rebuild search index
mkdocs build --clean

# Check search plugin in mkdocs.yml
# Ensure 'search' plugin is enabled

# Verify search_index.json exists
ls site/search/search_index.json

# Check browser console for errors
# Open DevTools → Console

# Clear browser cache and retry
```

Confirm the public search index responds at `https://buksa.github.io/movian-docs/search/search_index.json`. If it is available but search results remain empty, inspect the browser console and confirm the page being searched has reached the public site.

#### Issue: Mermaid Diagrams Not Rendering

**Symptoms:**

- Diagrams show as code blocks
- Mermaid syntax not processed

**Solutions:**

```yaml
# Verify pymdownx.superfences configuration in mkdocs.yml
markdown_extensions:
  - pymdownx.superfences:
      custom_fences:
        - name: mermaid
          class: mermaid
          format: !!python/name:pymdownx.superfences.fence_code_format
```

```bash
# Check Mermaid syntax
# Use Mermaid Live Editor: https://mermaid.live/

# Rebuild documentation
make build
```

The local build confirms that MkDocs processes the configured `mermaid` fence; it does not verify that a deployed browser renders every diagram. Check the published page in a browser if diagram rendering is the reported symptom.

#### Issue: Slow Build Times

**Symptoms:**

- Build takes several minutes
- GitHub Actions timeout

**Solutions:**

```bash
# Enable caching in GitHub Actions
# Already configured in deploy-docs.yml

# Optimize images
# Compress large images before committing

# Reduce plugin usage
# Disable unnecessary plugins in mkdocs.yml

# Use incremental builds locally
make dev  # Watches for changes
```

The workflow caches pip dependencies. A slow local preview and a slow Actions build can have different causes; use the build log to identify which step takes time before changing configuration.

### Rollback Procedures

#### Rollback to Previous Commit

1. Identify the bad change and the last known-good state with `git log --oneline`.
2. Create a short-lived branch for the correction.
3. Revert the bad commit on that branch:
    ```bash
    git revert <commit-hash>
    ```

4. Run `make test` and resolve any conflicts or validation failures.
5. Push the branch and open a pull request:
    ```bash
    git push -u origin revert-bad-change
    ```

6. After review and merge to `master`, the Pages workflow deploys the reverted content.

#### Rollback to Previous Tag

Tags do not publish separate Pages versions. If a source tag points to the revision whose text needs restoring, use that revision to identify the content, then make the correction through the reviewed revert procedure above. Do not deploy the tag directly.

Use `git show <commit-hash>:docs/path/to/page.md` to inspect the tagged source before preparing the correction. Review the diff carefully so the rollback changes only the intended page content.

#### Emergency Rollback

For an urgent correction, use the same branch, validation and pull-request process, and clearly describe the user-visible impact in the pull request. After the fix is merged to `master`, monitor the Pages workflow and rerun it on `master` if the deployment run needs another attempt. Do not push directly to `master` or rewrite a Pages branch.

### Getting Help

If issues persist:

1. **Check Documentation**: Review [Update Procedures](update-procedures.md)
2. **GitHub Issues**: Search existing issues or create new one
3. **MkDocs Documentation**: https://www.mkdocs.org/
4. **Material Theme Docs**: https://squidfunk.github.io/mkdocs-material/
5. **GitHub Pages Docs**: https://docs.github.com/en/pages

---

## Best Practices

### Pre-Deployment Checklist

Before deploying significant changes:

- [ ] Test build locally: `make test`
- [ ] Preview locally: `make dev`
- [ ] Review the proposed changes: `git diff`
- [ ] Review the final diff before opening a pull request
- [ ] Update `CHANGELOG.md` when the documentation change is notable
- [ ] Create a descriptive commit message
- [ ] Open a pull request and include the pages changed
- [ ] Confirm the merged `master` run succeeds

### Deployment Timing

- **Major updates**: Follow the same reviewed merge and workflow process as other changes
- **Urgent fixes**: Use a short-lived branch and explain the impact in the pull request
- **Routine updates**: Check the workflow result after the merge

### Monitoring

- **Notifications**: Check your personal GitHub notification preferences if workflow alerts are needed
- **Run status**: Review the build and deploy jobs in the Actions run
- **User feedback**: Review reported problems in the repository's issue tracker

### Security

- **Permissions**: Limit write access to repository
- **Changes**: Submit a reviewed pull request to `master`; the deployment workflow runs after merge
- **Secrets**: Never commit sensitive information
- **Dependencies**: Keep dependencies updated

---

## Appendix

### Quick Reference

```bash
# Local development
make dev                         # Serve the site locally
make build                       # Strict MkDocs build

# Validation
make test                        # Strict build, i18n check, offline plugin tests

# Publishing
git push -u origin my-branch     # Push the branch, then open a pull request
# Merging the reviewed pull request to master triggers the Pages workflow

# Verification
curl -I https://buksa.github.io/movian-docs/  # Check site accessibility
```

### Useful Links

- **Repository**: https://github.com/Buksa/movian-docs
- **Documentation Site**: https://buksa.github.io/movian-docs/
- **GitHub Actions**: https://github.com/Buksa/movian-docs/actions
- **MkDocs**: https://www.mkdocs.org/
- **Material Theme**: https://squidfunk.github.io/mkdocs-material/

---

*The published site reflects the current `master` deployment.*
