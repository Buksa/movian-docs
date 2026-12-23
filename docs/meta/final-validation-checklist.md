# Final Validation and Quality Assurance Checklist

Use this checklist for a specific documentation change or review; it is not a report of project-wide coverage.
Run `make test` after the final edit and record source checks and live behavior separately.

## Overview

Use these steps to inspect the pages touched by a change, identify gaps, and decide what evidence is needed before publishing.

## Validation Categories

### 1. Requirements Completeness

#### Requirement 1: Architecture Documentation
- [ ] Clear overview of Movian's purpose and capabilities
- [ ] Comprehensive architecture diagram showing major components
- [ ] Explanation of C/C++ and ECMAScript interaction
- [ ] Application lifecycle documentation (startup to plugin loading)
- [ ] Technical terms defined in glossary
- [ ] Quick Start guide for common tasks
- [ ] Links to source code for major components

**Review rule:** Mark an item complete only after checking its evidence.  
**Evidence to record:** Relevant architecture pages, source revision, and the result of the review.

#### Requirement 2: Plugin System Documentation
- [ ] Complete plugin architecture documentation
- [ ] plugin.json manifest structure with all fields
- [ ] All ECMAScript modules documented
- [ ] Code examples from real plugins
- [ ] Plugin registration and lifecycle management
- [ ] HTTP request handling and network APIs
- [ ] Content parsing (HTML, XML, JSON)
- [ ] XML and XMLRPC modules documented
- [ ] Non-standard API naming conventions identified
- [ ] Comparison between built-in and enhanced modules
- [ ] Settings and configuration management

**Review rule:** Mark an item complete only after checking its evidence.  
**Evidence to record:** Plugin pages checked, relevant source revision, and any API or example gaps.

#### Requirement 3: UI System Documentation
- [ ] GLW rendering engine architecture
- [ ] View files syntax and component system
- [ ] Skin directory structure examples (flat skin analysis)
- [ ] Available UI widgets and properties
- [ ] Relationship between skins and themes (theme.view)
- [ ] View file preprocessing and include system
- [ ] Expression syntax and variable system
- [ ] Layout debugging techniques
- [ ] OSD system and media player components
- [ ] Modular skin architecture with component categories
- [ ] Macro system (all macros from theme.view)
- [ ] Global configuration architecture (universe.view)
- [ ] Skin entry point and component loading
- [ ] Event handling and system integration
- [ ] Style system and global variables
- [ ] Navigation and page management
- [ ] Popup and notification system integration

**Review rule:** Mark an item complete only after checking its evidence.  
**Evidence to record:** UI pages and source files inspected; distinguish parser checks from live rendering.

#### Requirement 4: Core Development Documentation
- [ ] Complete directory structure with explanations
- [ ] Build system and platform-specific configurations
- [ ] Key entry points in C/C++ codebase
- [ ] Major subsystems (media, networking, database)
- [ ] Dependency management and external libraries
- [ ] Media playback pipeline
- [ ] Plugin loading and sandboxing mechanisms

**Review rule:** Mark an item complete only after checking its evidence.  
**Evidence to record:** Build and architecture pages compared with the current source and supported platforms.

#### Requirement 5: Documentation Maintainability
- [ ] Consistent formatting and structure
- [ ] References to actual source files and examples
- [ ] Clear navigation between related topics
- [ ] Diagrams using Mermaid format
- [ ] Logical sections with cross-references

**Review rule:** Mark an item complete only after checking its evidence.  
**Evidence to record:** Pages compared for shared terminology, links, and formatting.

#### Requirement 6: Installation Instructions
- [ ] Step-by-step instructions cover the supported Linux and macOS builds
- [ ] System dependencies and required versions match the current build configuration
- [ ] Troubleshooting guidance names reproducible build failures and supported remedies
- [ ] Development and debugging setup applies to the named platform
- [ ] Installation checks describe what the command or result proves

**Review rule:** Mark an item complete only after checking its evidence.  
**Evidence to record:** Supported platform guides and the source or build instructions checked.

#### Requirement 7: Complete API Reference
- [ ] Compare APIs in scope with the named source revision and record uncovered names
- [ ] Check documented parameter types and return values against implementation
- [ ] Label code examples with the evidence actually collected
- [ ] Review error behavior and edge cases supported by source
- [ ] Include release or deprecation claims only when source evidence supports them

**Review rule:** Mark an item complete only after checking its evidence.  
**Evidence to record:** API pages, source paths and revisions checked, plus known coverage gaps.

#### Requirement 8: Working Examples
- [ ] Review plugin examples at their documented complexity levels
- [ ] Confirm each manifest uses the supported API version and required files
- [ ] Confirm each route or item link has a matching handler
- [ ] Review skin and theme examples for valid GLW syntax
- [ ] Explain source-backed patterns and known limitations

**Review rule:** Mark an item complete only after checking its evidence.  
**Evidence to record:** Example paths reviewed, syntax/runtime checks performed, and any missing coverage.

#### Requirement 9: Source Code Accuracy
- [ ] Technical details based on actual source code analysis
- [ ] References to specific source files and line numbers
- [ ] Distinction between verified facts and assumptions
- [ ] Version information for documented features
- [ ] Platform-specific differences and limitations noted

**Review rule:** Mark an item complete only after checking its evidence.  
**Evidence to record:** Source paths, commit identifiers, and the claims those references support.

#### Requirement 10: Documentation Quality
- [ ] Clear, concise language throughout
- [ ] Diagrams for complex concepts
- [ ] Both reference and tutorial content
- [ ] Searchable and well-indexed
- [ ] Consistent naming conventions

**Review rule:** Mark an item complete only after checking its evidence.  
**Evidence to record:** Build result and the pages or rendered features reviewed.

### 2. Technical Validation

#### Code Examples
- [ ] All JavaScript examples syntactically valid
- [ ] All plugin examples load successfully
- [ ] All view file examples render correctly
- [ ] All JSON examples parse correctly
- [ ] All shell commands are safe and correct

**Validation:** Run `make test` for the strict build, language checks, and offline plugin fixtures; check plugin runtime behavior separately when needed.

#### Source References
- [ ] All file paths point to existing files
- [ ] All line numbers are within valid ranges
- [ ] All source references are current
- [ ] Version compatibility noted

**Validation:** Open each named source file at the cited commit and confirm that the path and line range support the claim.

#### Links and Cross-References
- [ ] All internal links resolve correctly
- [ ] All anchor links point to existing headers
- [ ] All cross-references are bidirectional
- [ ] No orphaned documentation files
- [ ] External links are valid (optional check)

**Validation:** Run `make test` for internal links; inspect external links separately. Cross-references need not be bidirectional.

#### Plugin Integration
- [ ] All plugin manifests are valid
- [ ] All plugins have required files
- [ ] JavaScript syntax is correct
- [ ] API usage follows documented patterns
- [ ] Service registration works correctly
- [ ] Route handling is implemented
- [ ] Error handling is present

**Validation:** `make test` runs offline Node fixtures, not plugins inside Movian. Use `mdev check js` for syntax and an isolated player session for runtime claims.

#### View File Syntax
- [ ] All view files use documented syntax
- [ ] Widget definitions are correct
- [ ] Expressions are valid
- [ ] Preprocessor directives work
- [ ] Macro usage is correct

**Validation:** `mdev check views` checks parsing; it does not prove that a view renders correctly in a running skin.

#### Macro System
- [ ] All macro definitions are valid
- [ ] Parameter naming follows conventions
- [ ] Macro invocations are correct
- [ ] Category organization is logical

**Validation:** No macro-specific validator is configured. Check macro definitions and references in source, then use `mdev check views` for parsing.

#### Skin Structure
- [ ] Required files present (universe.view, theme.view)
- [ ] Directory organization is correct
- [ ] Complexity level is appropriate
- [ ] Documentation is complete

**Validation:** Inspect the files and structure referenced by the page; `make test` does not validate every skin. The template fixture checks the skin generator.

### 3. Content Completeness

#### Documentation Sections
- [ ] Review architecture and installation pages for the platforms in scope
- [ ] Review plugin development pages against their source revision
- [ ] Review UI and theming pages for parser/runtime distinctions
- [ ] Review API pages for source-backed signatures and examples
- [ ] Review examples and templates for complete setup or a fragment label
- [ ] Review troubleshooting guidance for accurate symptoms and remedies
- [ ] Review FAQ answers and their evidence
- [ ] Review glossary terms and internal links
- [ ] Record omissions rather than claiming whole-section completion

**Review rule:** Mark an item complete only after checking its evidence.

#### Coverage Review
- [ ] List the major subsystems touched by the change
- [ ] Compare API names in scope with their source modules
- [ ] Compare view elements in scope with parser or registration source
- [ ] Compare widget guidance with the relevant GLW sources
- [ ] Compare macro references with actual definitions and call sites
- [ ] Record OSD topics and any gaps found in the changed pages

**Review rule:** Mark an item complete only after checking its evidence.

### 4. Usability Testing

#### Target Audience: Plugin Developers
- [ ] Ask a plugin developer to locate the service, route and manifest guidance needed for a small task
- [ ] Ask them to use the API reference and examples without relying on unstated setup
- [ ] Record unclear steps and missing links from the task walkthrough
- [ ] Check whether troubleshooting guidance addresses the observed failure

**Review method:** Walk through a representative plugin task and record the participant's steps and questions.

#### Target Audience: UI Designers
- [ ] Ask a UI designer to locate view syntax, widget and skin guidance for a concrete change
- [ ] Ask them to make or explain a small layout edit using the cited examples
- [ ] Record unclear syntax, missing prerequisites and unsupported assumptions
- [ ] Check that macro guidance points to real definitions and use sites

**Review method:** Walk through a representative view-file task and record the participant's steps and questions.

#### Target Audience: Core Developers
- [ ] Ask a core developer to trace one documented subsystem from its page to source
- [ ] Check that the named source paths and commit identify the implementation
- [ ] Follow the documented build instructions for a supported platform
- [ ] Record source or build details that need correction

**Review method:** Walk through a representative source-navigation task and record the participant's steps and questions.

### 5. Quality Review

#### Accuracy Review

- Check every source-dependent claim against the cited commit.
- Mark what was syntax-checked, run offline, or observed in Movian.
- Do not turn a parser result into a runtime claim.

#### Coverage Review

- List the pages and topics touched by the change.
- Compare their claims with relevant source and existing reference pages.
- Record unresolved omissions; do not use a percentage as evidence of coverage.

#### Maintainability Review

- Check that examples and commands have complete context or are labelled as fragments.
- Confirm that a future reader can find the source path and exact commit.
- Use `CHANGELOG.md` for notable user-visible documentation changes.

#### Consistency Review
- [ ] Consistent file naming conventions
- [ ] Consistent heading structure
- [ ] Consistent code formatting
- [ ] Consistent terminology (via glossary)
- [ ] Consistent diagram style (Mermaid)

**Review rule:** Mark an item complete only after checking its evidence.

### 6. Publication Readiness

#### Build System
- [ ] Check `mkdocs.yml` site URL, language configuration, plugins and navigation paths
- [ ] Run `make test` after the final edit and resolve any strict-build or offline-test failures
- [ ] Search the generated site and inspect navigation after relevant changes
- [ ] Inspect the rendered page when a visual or interactive surface changed
- [ ] Record the run result and any runtime behavior not exercised

**Review rule:** Mark an item complete only after checking its evidence.  
**Review record:** `make test` output and the page or rendered surface inspected.

#### Deployment
- [ ] Confirm `.github/workflows/deploy-docs.yml` publishes from `master`
- [ ] Confirm the workflow runs `make test` and uploads the generated `site/` artifact
- [ ] Confirm GitHub Pages uses the Actions deployment
- [ ] Do not infer a release or versioned-site process from Git tags

**Review rule:** Mark an item complete only after checking its evidence.  
**Review record:** Workflow source and the relevant deployment run.

#### Maintenance
- [ ] Check update instructions against the current branch and review process
- [ ] Check documented validation commands against `Makefile` and workflows
- [ ] Review contribution instructions for valid commands and links
- [ ] Point readers to the repository issue tracker for documentation problems

**Review rule:** Mark an item complete only after checking its evidence.  
**Review record:** Relevant procedure pages, `Makefile`, and workflow files.

## Validation Execution Plan

### Phase 1: Automated Testing
1. Run `make test` after the final edit.
2. Fix any reported build, language or offline-fixture failures.
3. Re-run `make test` after the fix.
4. Record the command and its result, including the checks it covers.
5. Do not claim that this validates Movian runtime behavior.

### Phase 2: Manual Review
1. Review the changed pages and their directly linked references.
2. Check terminology, source citations and local links.
3. Check diagram syntax and describe what each diagram represents.
4. Inspect examples for complete setup, valid APIs and stated limitations.
5. Check rendered navigation or search in the site when that surface changed.

### Phase 3: Usability Review
1. Choose a task that matches the intended audience.
2. Ask a representative reader to follow the relevant instructions.
3. Record where the reader hesitates or needs unstated information.
4. Update the instructions and repeat the task after the final edit.

### Phase 4: Final Verification
1. Re-run `make test` after all edits.
2. Confirm the final diff contains the reviewed text and preserves page URLs.
3. Check each cited source path and commit.
4. State any untested runtime behavior in the change report.

## Validation Results

Use this record for the current change; do not leave a status template that implies checks ran:

### Automated Test Results
- **Command:** ____________________
- **Result:** ____________________
- **Scope and limits:** ____________________

### Manual Review Results
- **Pages and source revisions checked:** ____________________
- **Internal and external links:** ____________________
- **Findings that remain:** ____________________

### Usability Review Results
- **Audience and task:** ____________________
- **Observed questions or obstacles:** ____________________
- **Changes made after review:** ____________________

## Sign-Off

### Technical Accuracy
- **Reviewer:** _________________
- **Date:** _________________
- **Status:** ☐ Approved ☐ Needs Revision

### Completeness
- **Reviewer:** _________________
- **Date:** _________________
- **Status:** ☐ Approved ☐ Needs Revision

### Usability
- **Reviewer:** _________________
- **Date:** _________________
- **Status:** ☐ Approved ☐ Needs Revision

### Publication Readiness
- **Reviewer:** _________________
- **Date:** _________________
- **Status:** ☐ Approved ☐ Needs Revision

## Next Steps

After validation is complete:

1. Address identified issues in the relevant pages.
2. Run `make test` after the final edit.
3. Recheck source references against the cited Movian commit.
4. Open a pull request with a concise description and checks run.
5. Merge through the reviewed `master` workflow.
6. Confirm the GitHub Pages deployment workflow succeeds.
7. Inspect the published URL for the changed content.
8. Track reader-reported issues in the repository issue tracker.

---

The Pages deployment is defined in `.github/workflows/deploy-docs.yml` and publishes from `master`.
