# Accuracy of Movian documentation

- A source-verified claim requires reading the named source commit; that is not a live test.
- Where a claim was tried on a running player, the page names the build and platform.
- `make test` checks the MkDocs build, internal links, the two languages and offline plugin fixtures. It does not check facts about Movian.
- Found an error? [Open an issue](https://github.com/Buksa/movian-docs/issues) with the page, sentence and source line.

A parser result and a live-rendering result are different evidence. Registering a service does not prove that its route or media item opens.

## Evidence labels

### `SOURCE-VERIFIED`

Use this label only for a claim checked against the named Movian source commit. Cite the file and exact lines that establish the behavior. This records source evidence; it does not claim the behavior was tried in a running player.

### `LOCAL-VERIFIED (OMP)`

Use this label for an observed result in a named local build and environment. Include the build revision, platform, action taken and visible result. Do not use it to generalize to another platform or source revision.

### `REPORTED`

Use this label when a user, issue or maintainer reports behavior that has not been reproduced. Link the report when public, and keep the report distinct from source-derived facts.

### `INFERRED`

Use this label when a conclusion follows from source but no direct runtime observation establishes it. State the source facts and the reasoning separately.

### `UNKNOWN`

Use this label when the available evidence does not decide the claim. Do not replace an unknown with a guessed version, test result or behavior.

### `SUPERSEDED`

Use this label for a claim replaced by newer source or runtime evidence. Link the newer claim and preserve the older source revision when it explains why the behavior changed.

Do not add a status badge to every section. State evidence where a claim needs it, and keep source reading, syntax checks, offline fixtures and live behavior as separate kinds of evidence.

## Verification Methods

### Method 1: Source Code Analysis

Direct analysis of Movian source code to verify documented behavior.

**Process:**
1. Locate relevant source files
2. Read and analyze implementation
3. Compare with documentation
4. Update documentation if discrepancies found
5. Add source references

**Example fragment** (the plugin entry file must declare `http`; `url` is supplied by its caller):

```javascript
var http = require('movian/http');
var response = http.request(url, { noFail: true });

if (response.statuscode === 200) {
  var data = JSON.parse(response.toString());
}
```

The native request options are read in `es_io.c`; the wrapper exposes `statuscode`, response headers, `bytes`, `contenttype` and `toString()`. There is no `timeout` option or `body` field in this response API. `noFail: true` keeps an HTTP error response available for a `statuscode` check; without it, HTTP errors can throw.

### Method 2: Automated repository checks

`make test` runs the checks defined by this repository: a strict MkDocs build, language checks and offline plugin fixtures. Those fixtures do not make live HTTP requests in Movian.

**Process:**
1. Read the target in `Makefile`
2. Identify which files and behavior that target exercises
3. Run the target after the final documentation edit
4. Report its result without extending it to untested runtime behavior
5. Use a separate DevKit run when a claim depends on live Movian

### Method 3: Manual Testing

Manual testing of documented features in actual Movian environment.

**Process:**
1. Set up Movian test environment
2. Follow documented procedures
3. Verify results match documentation
4. Document any discrepancies
5. Update documentation as needed

**Example record fields:**

- **Build:** Movian revision or build identifier
- **Platform:** platform and display or device, when relevant
- **Action:** command, route or key sequence
- **Observed:** visible result and relevant log outcome
- **Not exercised:** behavior outside this run

A plugin-loading test can establish that a manifest parsed and the entry file ran. It does not establish that every route works, that a view renders on another skin, or that media playback succeeds. A parser check is not a live result.

### Method 4: Issue reports

Issue reports identify claims that need investigation; they are not source or runtime proof by themselves.

**Process:**
1. Read the reported page and exact sentence
2. Locate the source revision named by the page or by the report
3. Compare the claim with the implementation
4. Run a relevant check when behavior needs runtime evidence
5. Correct the page or explain the evidence that supports it

## Verification Workflow

### Initial Documentation

When creating new documentation:

```mermaid
graph TD
    A[Research Topic] --> B[Analyze Source Code]
    B --> C[Write Documentation]
    C --> D[Add Source References]
    D --> E[Write Tests]
    E --> F[Run Validation]
    F --> G{Does the check answer the claim?}
    G -->|Yes| H[Record evidence type and source revision]
    G -->|No| I[Choose a relevant check]
    I --> F
    H --> J[Commit the documentation change]
```

### Re-checking a claim

Re-check a source-dependent claim when the cited source changes, a user reports a discrepancy, or the page example changes:

```mermaid
graph TD
    A[Source or report changes] --> B[Open the relevant source]
    B --> C{Claim still matches?}
    C -->|Yes| D[Keep the source reference]
    C -->|No| E[Correct the wording or example]
    E --> F[Search for repeated claims]
    F --> G[Run the relevant checks]
    G --> H[Record source and runtime evidence separately]
```

## Evidence notes

### A compact record

Keep a short evidence note beside a changed claim when readers need to distinguish source facts from a runtime observation:

```markdown
**Claim:** <one sentence>
**Source:** <repository-relative path and line range> at <commit>
**Runtime:** <build, platform and action, or “not run”>
**Boundary:** <what this evidence does not establish>
```

The note is prose, not a machine-readable status file. It should identify evidence, not assign a percentage to the whole page.

### What evidence can establish

| Evidence | Establishes | Does not establish |
|----------|-------------|--------------------|
| Reading a source file at a commit | What that implementation does on the inspected path | That a runtime path was exercised |
| `mdev check js` | JavaScript syntax accepted by the selected Duktape build | API availability, route behavior or rendering |
| `mdev check views` | View-file parsing | Live layout, focus or skin behavior |
| `make test` | Strict MkDocs build, language checks and offline plugin fixtures | Movian source accuracy or live playback |
| A named live run | The observed action and result in that build and environment | Behavior on other builds or platforms |

Use the narrowest evidence that answers the claim. Do not report a syntax check as a successful plugin test, or a source read as a live rendering result.

## Applying evidence to a claim

### Start with a testable sentence

Write the factual statement being checked as one sentence. Separate statements that need different evidence. For example, “the manifest accepts API v2” and “the service tile opens its route” are different claims: source inspection can establish the first, while the second needs a runtime observation.

Before changing an example, identify what it demonstrates:

- A manifest example demonstrates the accepted keys and plugin type.
- A `require()` example demonstrates a module name and export.
- A route example demonstrates URL matching and page properties.
- A view example demonstrates GLW syntax, not how a particular skin renders it.
- A build command demonstrates the configured target only when it exists in `Makefile` or a workflow.

Do not turn a broad sentence such as “works on all platforms” into a test result from one build. Narrow the wording to the source fact or the platform actually exercised.

### Read the right implementation

Use the repository and commit named for the claim. Locate the declaration, implementation and any wrapper that changes what plugin authors see.

1. Find the public API entry point or parser rule.
2. Read the implementation that handles the call or syntax.
3. Read the wrapper when the public API is implemented in a different layer.
4. Check callers when return values, scope or lifecycle behavior matter.
5. Read the error branch before documenting an exception or failure message.
6. Compare every example with the same API version and syntax.
7. Search the current page for repeated versions of the claim.
8. Cite the relevant repository-relative path and line range.

A symbol name alone does not establish its options or return value. A generated API index can help locate a declaration, but the implementation and caller determine runtime behavior. If an assertion depends on the absence of a field or function, define the source area searched; do not infer a global absence from one file.

### Source layers to compare

| Claim | Source to inspect | Boundary |
|-------|-------------------|----------|
| Plugin manifest keys and API version | `src/plugins.c` | Manifest parsing does not prove that a route opens |
| Page routes and `appendItem()` | `res/ecmascript/modules/movian/page.js` | API implementation does not prove skin rendering |
| HTTP request options | `src/ecmascript/es_io.c` | Native options do not alone describe the JavaScript response wrapper |
| HTTP response fields | `res/ecmascript/modules/movian/http.js` | A wrapper field does not prove a remote server response |
| GLW tokens and macros | `src/ui/glw/glw_view_lexer.c`, `glw_view_preproc.c` | Parser acceptance does not prove layout |
| Documentation check scope | `Makefile`, `.github/workflows/validate-docs.yml` | CI checks do not validate Movian behavior |

Use a commit-specific line range. Line numbers can move between commits, so keep the commit beside the citation when reproducing the exact evidence.

### Check plugin API examples

Plugin examples use the API version and JavaScript syntax accepted by the target build. A new plugin manifest uses `"type": "ecmascript"` and `"apiversion": 2`. Plugin JavaScript for Duktape uses ES5 syntax; do not add `let`, `const`, arrow functions, template strings, promises, `async` functions or classes.

`Plugin.id` includes the plugin id and origin. Build a route from that value rather than assuming a short id is globally unique:

```javascript
var page = require('movian/page');
var url = Plugin.id + ':start';

new page.Route(url, function(page) {
  page.type = 'directory';
  page.metadata.title = 'Example';
  page.loading = false;
});
```

This fragment registers a route but does not expose it on the home screen. A complete plugin needs a service or another navigation path. A successful syntax check does not establish that a route callback ran.

Check an API method's return value in the implementation before writing a return description. `page.appendItem()` returns a new Item; this does not prove that the item URL can be opened. A test of the URL needs a matching route or a source that the player can open.

### Check HTTP examples

The public request module is `movian/http`; examples must import it. `http.request()` without a callback blocks, so a synchronous example should state that it is synchronous. For an HTTP error response that the plugin must inspect, use `{ noFail: true }` and check `response.statuscode`.

The JavaScript response wrapper exposes `statuscode`, `headers`, `bytes`, `contenttype` and `toString()`. It does not expose `response.body`, `response.headers["content-type"]` or a `timeout` option. Do not infer a redirect, retry or timeout contract from a single request example.

When documenting a cache option, check the consumer of that option and its unit. `cacheTime` is measured in seconds. Do not silently convert it to milliseconds or describe it as a duration in another unit.

### Check GLW examples

View files use GLW syntax, not XML. Use a `view` code fence for GLW and a JavaScript fence for plugin code. A parser check can establish that a view file parses; live layout, focus and skin behavior require the running player.

Macro definitions substitute named parameters. A parameter named `TEXT` should be used in the body where the text belongs; do not replace the widget name with a parameter unless that is the intended macro. For parser diagnostics, quote the message emitted by the relevant source rather than inventing a friendly paraphrase.

A property binding is evaluated in its GLW context. Check whether an expression is in page scope, a child widget, or a cloner before assigning `$self` or `$args`. Do not copy a cloner binding into a page-level example without checking its scope.

Some inputs can crash the parser or evaluator instead of producing a recoverable message. In particular, a `%` operation with a zero or unset divisor is not a safe example. If an animation helper is used, inspect its argument semantics; a larger `iir(value, divisor)` divisor makes the transition slower.

### Match the check to the claim

| Claim type | Minimum useful evidence |
|------------|-------------------------|
| A field or method exists | Read its declaration and implementation at a named source commit |
| A function returns an object | Read its return path and the caller that consumes it |
| A plugin file parses | Run the Duktape syntax check on that file |
| A route or service works | Load the plugin in Movian and open the route through the player |
| A GLW view parses | Run the view parser on that file |
| A widget renders or receives focus | Open it in the relevant skin and observe it |
| A repository check passes | Run the named Make target after the final edit |
| A link is reachable | Test the actual destination; MkDocs validation is not an external-site check |

The same command can answer one claim and leave another unanswered. Record the exact action rather than writing “tested” without naming what ran.

### Search for repeated claims

After correcting an API or behavior statement, search the current page for its old names, options, values and example text. Search variants too: a false response field may appear in prose, a table and a code block.

Update all occurrences on that page. Do not leave a correct main example beside an older snippet that teaches the removed behavior. Search related pages when the same API appears in an index or guide, then record their changes separately.

### Preserve a useful evidence note

A source citation should let a reader locate the implementation without access to an agent's local checkout:

- Use a repository-relative file path.
- Include the source commit when the claim is revision-specific.
- Keep the line range narrow enough to identify the declaration or branch.
- Explain what the lines establish, not merely that they were read.
- Do not include local filesystem paths, private logs, user profiles or access tokens.

For runtime evidence, name the build and platform, the action taken, and what was visible or logged. If an action failed, report the observed failure and do not claim that the intended behavior succeeded.

## Source revisions and compatibility

### Naming the source revision

Do not publish a broad compatibility range unless the source history establishes it. Name the exact source commit used for a source-dependent statement:

```markdown
**Source:** Movian source at `<commit>`
**Reference:** `src/ecmascript/es_io.c:289`
```

A source commit identifies the implementation inspected. It does not automatically describe older or newer builds. Plugin API v2 is selected in `plugin.json` with `"type": "ecmascript"` and `"apiversion": 2`; check the target build's source before claiming compatibility with another API version.

### Recording a source change

Use the Git history to determine whether a behavior changed. Do not create a version history from guesses or infer a release date from a commit date.

```sh
git log --oneline -- src/ecmascript/es_io.c
git show <commit>:src/ecmascript/es_io.c
```

When the history does not establish a release boundary, describe the source revision rather than assigning a Movian version range.

### Deprecation claims

A deprecation statement needs source or release evidence that identifies the old API, replacement and version boundary. A missing function is not evidence that it was deprecated or scheduled for removal. For example, `movian/http` exposes `request`; do not invent an `http.get()` migration example.

## Quality Assurance Checks

### Project checks

`make test` is the required documentation check. It runs the strict build, language checks and offline plugin fixtures. `make test-plugins` runs only the Node fixtures.

For plugin syntax, `mdev check js <file>` parses JavaScript with the selected Duktape build. For view syntax, use `mdev check views <file>`. These checks do not execute code or render a live skin. A live player test is needed to establish behavior that depends on Movian runtime state.

### QA checklist

Before changing or publishing an example:

- [ ] Source claims name the inspected commit and relevant file lines
- [ ] Plugin examples use ES5 syntax and declare their `require()` modules
- [ ] `make test` passes for the documentation repository
- [ ] Syntax-only checks are described as syntax checks
- [ ] Runtime claims name the build, platform and observed action
- [ ] External links are not described as checked by `make test`

## Handling Inaccuracies

### When Inaccuracies Are Found

1. **Document the claim**
   ```markdown
   **Claim:** <quote the sentence>
   **Evidence:** <source path and commit, or report link>
   **Result:** <observed behavior or unresolved question>
   ```

2. **Investigate the cause**
   - Open the source file at the relevant commit
   - Check whether the claim concerns source, parsing, offline tests or runtime behavior
   - Reproduce on the named build only when a live result is needed
   - Avoid treating a difference between builds as a documentation error until source revisions are compared

3. **Update Documentation**
   - Correct inaccurate information
   - Add clarifications
   - Update examples
   - Add warnings if needed

4. **Choose evidence**
   - Run `make test` for the documentation repository
   - Run a syntax check for changed JavaScript or view syntax
   - Use a live player only for claims that need runtime evidence

5. **Record the result**
   - Name the source commit and relevant lines
   - Keep source, syntax, offline-test and live evidence distinct
   - Update every repeated instance of the claim
   - Do not add a status date or claim that the source read was a live test

### Reporting a discrepancy

Use the documentation repository's issue tracker for an inaccurate or ambiguous claim. Include the exact page and sentence, and add a source path and commit when you have them:

```markdown
## Page and claim
<relative page URL and exact sentence>

## Evidence
<source path and commit, report link, or relevant build>

## Expected and observed
<what the source or player shows>

## Boundary
<what has not been reproduced or which platform is affected>
```

## Continuous Improvement

### Review triggers

Review the affected claim when one of these changes occurs:

| Trigger | Re-check |
|---------|----------|
| Core source changes | Re-read the cited function at the new commit |
| API signature changes | Update the example and its `require()` lines |
| Plugin or view example changes | Search for repeated claims and run the relevant syntax check |
| Runtime bug report | Compare source revisions and reproduce only the reported behavior |
| Site configuration changes | Confirm the `make test` and workflow descriptions |


### Review Process

1. Select the claim affected by a source or report change
2. Read the relevant source at the named revision
3. Compare the wording and every repeated example with that source
4. Choose a syntax, offline or live check only when it answers the claim
5. Correct the page and describe the evidence that was actually obtained
6. Keep unresolved behavior distinct from source-derived facts

### Reading test results

A green command is evidence for the checks it ran, not for every statement in a page:

- `make test` is the documentation repository's required check.
- `make test-plugins` runs only the offline Node fixtures.
- `mdev check js` and `mdev check views` parse the supplied source files.
- A live player run establishes only the actions and screen results observed in that run.
- None of these commands yields an accuracy percentage for all pages.

## Integration with Development

### Documentation-Driven Development

Use documentation accuracy tracking to drive development:

1. **Document First**: Write documentation before implementation
2. **Verify Against Code**: Ensure implementation matches docs
3. **Update Together**: Update docs and code simultaneously
4. **Test Both**: Test code and documentation together

### Code Review Integration

Include documentation review in code reviews:

```markdown
## Code Review Checklist

- [ ] Code changes reviewed
- [ ] Tests added/updated
- [ ] Documentation updated
- [ ] Documentation accuracy verified
- [ ] Source references added
- [ ] Examples tested
```

## Tools and automation

### Defined checks

| Command | What it checks | What it does not check |
|---------|----------------|------------------------|
| `make test` | Strict MkDocs build, internal links, language checks and offline plugin fixtures | Facts about Movian or live behavior |
| `make test-plugins` | Offline Node plugin fixtures | Movian runtime behavior |
| `mdev check js <file>` | JavaScript syntax with the selected Duktape build | Module availability or execution |
| `mdev check views <file>` | View-file syntax | Skin rendering or focus behavior |
| A named DevKit run | The actions actually performed and observed | Other builds or platforms |

The workflows are `.github/workflows/validate-docs.yml` (runs `make test` on pushes and pull requests to `master`) and `.github/workflows/deploy-docs.yml` (builds and publishes from `master`). The deploy workflow does not replace the source review described above.

## Reporting

### Evidence note example

Use an example only to show the fields that belong in a source or runtime note. Replace the placeholders with observed information; do not publish an invented report:

```markdown
**Claim:** `http.request()` returns a response object.
**Source:** `res/ecmascript/modules/movian/http.js` at `<source commit>`
**Runtime:** <named build, platform and action, if tested>
**Result:** The wrapper exposes `statuscode`, `headers`, `bytes`, `contenttype` and `toString()`.
**Boundary:** This source reading does not prove behavior in another build.
```

### Issue follow-up

A maintainer can reply to an issue with a source reference, a runtime result, or a request for more evidence. Close the issue only when the reported sentence is corrected or the evidence explains why it is accurate. Do not use a date or percentage as a substitute for that evidence.

---

**Related documents:**
- [Source references](source-references.md)
- [Documentation standards](documentation-standards.md)
- [Offline test commands](../tests/README.md)
