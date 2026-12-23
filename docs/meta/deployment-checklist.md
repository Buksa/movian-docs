# Deployment Checklist

## Overview

This checklist ensures all necessary steps are completed before deploying documentation updates. Use this for both routine updates and major releases.

---

## Pre-Deployment Checklist

### Content Validation

- [ ] **Accuracy Review**: All technical information verified against source code
- [ ] **Completeness**: All sections complete with no TODO markers
- [ ] **Grammar & Spelling**: Content proofread for errors
- [ ] **Formatting**: Consistent formatting throughout
- [ ] **Code Examples**: All code examples syntactically correct
- [ ] **Links**: All internal and external links functional
- [ ] **Images**: All images display correctly with alt text
- [ ] **Diagrams**: Mermaid diagrams render properly

### Technical Validation

```bash
# Strict MkDocs build, i18n and offline plugin fixtures
make test

# Offline plugin fixtures
make test-plugins

# Build or preview locally
make build
make dev
```

- [ ] **Build Success**: `make test` completes without errors
- [ ] **No Warnings**: Strict build reports no warnings
- [ ] **Local Preview**: Documentation reviewed at http://127.0.0.1:8000/movian-docs/
- [ ] **Navigation**: All pages accessible through navigation
- [ ] **Search**: Search functionality works correctly
- [ ] **Mobile View**: Responsive design verified

### Version Control

- [ ] **Clean Working Directory**: No uncommitted changes (or intentionally staged)
- [ ] **Correct Branch**: On appropriate branch (master for production)
- [ ] **Commit Messages**: Descriptive commit messages
- [ ] **Pull Request**: Changes are reviewed on a branch before merging to `master`

### Documentation Standards

- [ ] **Style Guide**: Follows [Documentation Standards](documentation-standards.md)
- [ ] **Glossary**: New technical terms added to glossary
- [ ] **Cross-References**: Related sections properly linked
- [ ] **API Documentation**: API changes documented with examples
- [ ] **Deprecations**: Deprecated features clearly marked

---

## Deployment Execution

### Automatic Deployment (Recommended)

```bash
# 1. Ensure all changes committed
git status

# 2. Push the branch and open a pull request
git push -u origin my-branch
# Open a pull request; after it is merged to master, deployment runs.

# 3. Monitor deployment
# Visit: https://github.com/Buksa/movian-docs/actions
```

- [ ] **Branch Push**: Branch pushed and pull request opened
- [ ] **Validation**: The validation workflow passes on the pull request
- [ ] **Master Merge**: Pull request merged to `master`
- [ ] **Deploy Job**: Deploy workflow completes successfully
- [ ] **No Errors**: No errors in workflow logs

### Workflow dispatch (If Needed)

The deploy workflow can be started manually from GitHub Actions on `master`. Use this only when the normal `master` push did not start a deployment; it still builds the `site/` artifact and deploys through `actions/deploy-pages`.

- [ ] **Branch**: Select `master` in the workflow dispatch form
- [ ] **Build**: The build job runs `make test` and uploads the Pages artifact
- [ ] **Deploy**: The deploy job completes successfully
- [ ] **Result**: The site URL shows the expected change

Do not run `mkdocs gh-deploy` or push a `gh-pages` branch; this repository uses the Pages artifact deployment workflow.

---

## Post-Deployment Verification

### Immediate Checks (Within 5 Minutes)

```bash
# Check site accessibility
curl -I https://buksa.github.io/movian-docs/

# Check a specific updated page
curl -I https://buksa.github.io/movian-docs/path/to/updated/page/
```

- HTTP 200 shows that a response was served, not that the page rendered correctly.
- Open the page in a browser to inspect navigation and visible content.
- Record performance as a measurement only when it was actually measured.

- [ ] **Site Accessible**: Homepage loads (HTTP 200)
- [ ] **Updated Pages**: New/updated pages accessible
- [ ] **No 404 Errors**: All expected pages return 200
- [ ] **Deployment Time**: Site updated within expected timeframe

### Functional Verification

- [ ] **Homepage**: Main page displays correctly
- [ ] **Navigation Menu**: All menu items work
- [ ] **Search**: Search returns relevant results
- [ ] **Internal Links**: Sample internal links work
- [ ] **External Links**: Sample external links work
- [ ] **Code Blocks**: Syntax highlighting applied
- [ ] **Mermaid Diagrams**: Diagrams render correctly
- [ ] **Images**: Images load properly
- [ ] **Dark/Light Mode**: Theme switching works

### Cross-Browser Testing

- [ ] **Chrome/Edge**: Site works in Chromium browsers
- [ ] **Firefox**: Site works in Firefox
- [ ] **Safari**: Site works in Safari (if available)
- [ ] **Mobile Browser**: Site works on mobile devices

### Performance Verification

```bash
# Open the published page in a browser and inspect its rendered content.
# Use browser developer tools if a load-time measurement is needed.
```

- [ ] **Load Time**: Pages load without noticeable delay
- [ ] **Search Index**: Search index loads quickly
- [ ] **Images**: Images optimized and load quickly
- [ ] **No Console Errors**: Browser console shows no errors

### Accessibility Verification

- [ ] **Keyboard Navigation**: Can navigate with keyboard only
- [ ] **Screen Reader**: Content accessible to screen readers
- [ ] **Color Contrast**: Sufficient contrast ratios
- [ ] **Alt Text**: Images have descriptive alt text
- [ ] **Semantic HTML**: Proper heading hierarchy

---

### Source or API Documentation Changes

A Movian source change is not a GitHub Pages release. Keep API claims tied to the source commit and make the website deployment through the documentation repository's `master` workflow.

- [ ] **Source Revision**: Record the Movian commit used for each changed API claim
- [ ] **API Version**: Use the plugin API version accepted by the target source
- [ ] **Examples**: Keep plugin JavaScript compatible with Duktape ES5
- [ ] **Evidence**: Separate source reading, parser checks, offline fixtures and live results
- [ ] **Page Checks**: Run `make test` after the final documentation edit
- [ ] **Review**: Open a pull request against `master`
- [ ] **Deployment**: Confirm the Pages workflow publishes after merge
- [ ] **Follow-up**: Correct any reported discrepancy through another reviewed change

No release tag, release script or changelog entry is required to publish a documentation change.

---

## Rollback Checklist

### If Issues Detected Post-Deployment

#### Quick Rollback

```bash
# Revert the merged deployment commit on a new branch
git checkout -b revert-docs-deployment
git revert <commit-hash>
git push -u origin revert-docs-deployment
# Open a pull request; merging the revert to master republishes the restored content.
```

- [ ] **Issue Identified**: Problem clearly identified
- [ ] **Rollback Decision**: Decision made to rollback
- [ ] **Rollback Executed**: Rollback command executed
- [ ] **Verification**: Previous version restored
- [ ] **Issue Documented**: Problem documented for future reference

#### Post-Rollback

- [ ] **Root Cause**: Root cause identified
- [ ] **Fix Prepared**: Fix developed and tested locally
- [ ] **Re-deployment**: Fixed version deployed
- [ ] **Verification**: Fix verified in production
- [ ] **Documentation**: Incident documented

---

## Monitoring Checklist

### First 24 Hours

- [ ] **Error Monitoring**: Check for 404 errors in logs
- [ ] **User Feedback**: Review reported documentation issues
- [ ] **Analytics**: Review page views and search queries where analytics is available
- [ ] **Performance**: Monitor page load times
- [ ] **Availability**: Ensure site remains accessible

### First Week

- [ ] **Search Queries**: Review search terms for content gaps
- [ ] **Popular Pages**: Identify most-visited pages
- [ ] **Bounce Rate**: Check if users finding what they need
- [ ] **External Links**: Review changed external destinations separately from `make test`
- [ ] **User Issues**: Address any reported issues

---

## Emergency Deployment Checklist

### For Critical Fixes

Streamlined checklist for urgent deployments:

- [ ] **Issue Severity**: Confirmed as critical (site down, major error, security)
- [ ] **Minimal Fix**: Fix is minimal and targeted
- [ ] **Local Test**: Fix tested locally
- [ ] **Validation**: `make test` succeeds
- [ ] **Deploy**: Merge the reviewed fix to `master`; run workflow dispatch only if needed
- [ ] **Verify**: Fix verified in production
- [ ] **Notify**: Team notified of emergency deployment
- [ ] **Follow-up**: Proper review scheduled

```bash
# Emergency fix uses the normal reviewed deployment path
git checkout -b hotfix/critical-issue
# After the local fix is committed:
make test
git push -u origin hotfix/critical-issue
# Open a pull request; merge to master after review.
# If deployment did not start, run deploy-docs.yml on master.
```

---

## Checklist Templates

### Routine Update Template

```markdown
## Deployment: [Date] - [Brief Description]

### Pre-Deployment
- [ ] Content validated
- [ ] Tests passed
- [ ] Local preview reviewed
- [ ] Changes committed

### Deployment
- [ ] Branch pushed with `git push -u origin <branch>` and pull request merged to `master`
- [ ] Workflow succeeded
- [ ] Site updated

### Verification
- [ ] Homepage loads
- [ ] Updated pages accessible
- [ ] Navigation works
- [ ] Search functional

### Notes
- [Any relevant notes]
```

### Deployment Change Template

```markdown
## Deployment Change: [short description]

### Before merge
- [ ] Source and API claims name their source revision
- [ ] Changed documentation examples match the source
- [ ] `make test` passes after the last edit
- [ ] Relative links resolve in the strict build
- [ ] A live behavior claim names its test build and platform

### Pull request
- [ ] Branch pushed with `git push -u origin <branch>`
- [ ] Pull request targets `master`
- [ ] Review comments resolved
- [ ] Validation workflow passes

### After merge
- [ ] Deploy workflow completed from `master`
- [ ] Published site shows the expected content at `https://buksa.github.io/movian-docs/`
- [ ] Reported deployment errors are linked to the relevant workflow run
```

---

## Automation

### Pre-Commit Hook

A local hook is optional. If one is used, call the existing Make target from the repository root and propagate its exit status:

```sh
#!/bin/sh
set -eu
make test || exit 1
```

`make test` performs the strict MkDocs build, language checks and offline plugin fixtures. It includes `make test-plugins`, so calling both targets is redundant. The target does not start a Movian player, test external URLs or prove plugin runtime behavior.

A Python Markdown conversion is not a substitute for this strict site build. Keep source review and any required live player test separate from the hook.

### CI/CD Integration

The repository workflows are:

- `.github/workflows/validate-docs.yml`: runs `make test` on pushes and pull requests to `master`.
- `.github/workflows/deploy-docs.yml`: builds and deploys Pages from `master`, using the Pages artifact workflow.
- The deploy job depends on the build job, so a failed build does not publish an artifact.
- The deploy workflow also supports `workflow_dispatch` on `master`.

The validation workflow is also triggered for pull requests targeting `master`; it reports `make test` results but does not publish Pages. The deployment workflow accepts pushes to `master` and manual dispatch, builds the site artifact, then deploys it through the Pages environment.

A successful Pages deployment proves that the artifact was accepted. It does not prove that every external link is live or that all interactive browser behavior was tested.

The workflow uses Python 3.11 and Node 22, installs the pinned requirements, runs `make test`, and uploads the generated `site/` artifact. `actions/deploy-pages` publishes that artifact.

## Understanding workflow results

- A pull request to `master` runs `.github/workflows/validate-docs.yml` and reports the `make test` result.
- A pull-request validation run does not publish the site.
- A push to `master` starts `.github/workflows/deploy-docs.yml`; its build runs `make test`, uploads `site/`, then the deploy job publishes the artifact.
- If the build fails, fix the branch and update the pull request before merge.
- If the build passed but deployment failed, inspect the Deploy step and use workflow dispatch on `master` only after the issue is resolved.
- The published site is `https://buksa.github.io/movian-docs/`.

### Before pushing a branch

1. Run `make test` after the last documentation edit.
2. Run `make dev` and inspect the changed pages.
3. Check the changed page's relative links in the strict build.
4. Review changed external destinations separately; `make test` does not test them.
5. Push a feature branch and open a pull request targeting `master`.
6. Wait for the validation workflow and review to finish.
7. After merge, check the deploy workflow and published Pages URL.
8. If deployment failed, use the workflow result to choose a fix or manual dispatch.
9. Do not deploy a local build from an unrelated branch.
10. Use the rollback checklist to revert bad content through a pull request.

---

## Contact & Support

### Resources

- **Update Procedures**: [update-procedures.md](update-procedures.md)
- **Deployment Guide**: [deployment-guide.md](deployment-guide.md)
- **Documentation Standards**: [documentation-standards.md](documentation-standards.md)

### Getting Help

- **GitHub Issues**: Report problems or ask questions
- **Documentation**: Review MkDocs and Material theme docs

---

**Deployment source:** the `master` branch and `.github/workflows/deploy-docs.yml`.
