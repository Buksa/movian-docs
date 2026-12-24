# Documentation Standards

This document defines the standards, conventions, and best practices for contributing to the Movian Architecture Documentation. Following these guidelines ensures consistency, maintainability, and high quality across all documentation.

## Purpose and Scope

These standards apply to all documentation in the Movian documentation repository, including:

- Architecture documentation
- API references
- Guides and tutorials
- Code examples
- Reference materials

## Target Audiences

Documentation should be written with these primary audiences in mind:

1. **Plugin Developers** - JavaScript developers creating Movian extensions
2. **UI Designers** - Developers customizing Movian's interface and themes
3. **Core Contributors** - C/C++ developers working on Movian's core functionality
4. **System Integrators** - Developers embedding Movian in other applications

## Document Structure Standards

### File Organization

```
docs/
├── architecture/          # Core system architecture
├── plugins/              # Plugin development
│   ├── api/             # API references
│   └── examples/        # Working examples
├── ui/                  # UI system and theming
│   ├── view-files/      # View file syntax
│   ├── widgets/         # Widget documentation
│   ├── theming/         # Theming system
│   ├── examples/        # UI examples
│   └── source-analysis/ # GLW source analysis
├── media/               # Media player components
├── guides/              # How-to guides
├── reference/           # Quick reference materials
├── examples-templates/  # Reusable templates
├── tests/               # Validation and testing
└── meta/                # Documentation about documentation
```

### File Naming Conventions

- Use lowercase with hyphens: `plugin-architecture.md`
- Use descriptive names: `http-api.md` not `api2.md`
- README.md for section overviews
- Match directory names to content: `plugins/architecture.md`

### Document Template

Every documentation file should follow this structure:

```markdown
# Document Title

Brief one-paragraph overview of what this document covers.

## Overview

Detailed introduction explaining:
- What this document covers
- Who should read it
- Prerequisites (if any)
- Related documents

## [Main Content Sections]

### Section Heading

Content organized logically...

## Examples

Practical examples demonstrating concepts.

## Best Practices

Recommended patterns and approaches.

## Common Pitfalls

Things to avoid and why.

## See Also

- [Related Document 1](RELATIVE_PATH_TO_DOC)
- [Related Document 2](RELATIVE_PATH_TO_DOC)
```

## Writing Style Guidelines

### Voice and Tone

- **Use active voice**: "The plugin loads the manifest" not "The manifest is loaded by the plugin"
- **Be direct and concise**: Avoid unnecessary words
- **Use present tense**: "The function returns" not "The function will return"
- **Address the reader**: Use "you" when giving instructions
- **Be objective**: Avoid subjective terms like "easy" or "simple"

### Language Conventions

- **Use American English spelling**: "color" not "colour"
- **Capitalize proper nouns**: Movian, JavaScript, OpenGL, GLW
- **Use consistent terminology**: Refer to the glossary for standard terms
- **Avoid jargon**: Explain technical terms on first use
- **Define acronyms**: "GLW (OpenGL Widget)" on first use

### Formatting Standards

#### Headings

- Use sentence case: "Plugin architecture" not "Plugin Architecture"
- Use descriptive headings: "Creating a content provider plugin" not "Example 1"
- Maintain hierarchy: Don't skip levels (H1 → H2 → H3)
- Limit to 4 levels deep (H1-H4)

#### Code Formatting

**Inline Code**:

- Use backticks for: `function names`, `variable names`, `file paths`, `commands`
- Example: "The `http.request()` function accepts a URL parameter"

**Code Blocks**:

- Always specify language for syntax highlighting
- Include comments explaining complex logic
- Keep examples focused and minimal
- Use the relevant source, syntax, offline or live check; state which evidence applies to each example

```javascript
// Fragment from an API v2 plugin entry file
var service = require('movian/service');
service.create("My Service", "myservice:start", "video", true, 
  "skin://icons/ic_videocam_48px.svg");
```

**File Paths**:

- Use forward slashes: `src/ui/glw/glw.c`
- Use relative paths in documentation: `../plugins/api/core-api.md`
- Use `skin://` protocol for skin resources: `skin://theme.view`

#### Lists

**Unordered Lists**:

- Use for non-sequential items
- Start with a capital letter
- End with period if complete sentences
- Use consistent punctuation

**Ordered Lists**:

- Use for sequential steps or ranked items
- Number from 1 (Markdown auto-numbers)
- Use for procedures and tutorials

**Short Definitions**:
```markdown
**Term** - Definition of the term with explanation.
```

#### Emphasis

- **Bold** for UI elements, important concepts, warnings
- *Italic* for emphasis, introducing new terms
- `Code formatting` for technical terms, functions, variables
- Don't overuse emphasis - it loses impact

### Links and References

#### Internal Links

- Use relative paths: `[Plugin Architecture](../plugins/architecture.md)`
- Link to a file or to a heading that exists, for example `[Threading Model](../architecture/threading.md)`
- Run `make test`; the strict MkDocs build checks internal links. Check external links separately.

#### External Links

- **Use descriptive text**: `[Movian GitHub Repository](https://github.com/Buksa/movian)`
- Avoid "click here" or "this link"
- Include context: "See the [ECMAScript specification](https://example.com/) for details"

#### Source Code References

When referencing source code:

```markdown
**Source Reference**: `src/ecmascript/es_io.c:289`

Record the Movian source commit alongside the path when the exact implementation matters.
```

## Technical Content Standards

### API Documentation

Every API function must include:

````markdown
### function_name()

**Purpose**: Brief description of what the function does

**Syntax**:
```javascript
result = function_name(param1, param2, options)
```

**Parameters**:
- `param1` (type) - Description of parameter
- `param2` (type) - Description of parameter
- `options` (Object, optional) - Configuration options
    - `option1` (type) - Description
    - `option2` (type) - Description

**Returns**:
- (type) Description of return value

**Throws**:
- `ErrorType` - When this error occurs

**Example**:
```javascript
// Practical example showing typical usage
var result = function_name("value", 42, {
  option1: true
});
```

**Source Reference**: `src/path/to/file.c:line-range`

**Source revision**: cite the checked commit; include a release version only when confirmed

**See Also**:
- [Related Function](https://example.com/)
- [Related Guide](https://example.com/)
````

### Code Examples

#### Example Standards

- **Complete or clearly marked as a fragment**: Include required imports and setup, or identify omitted context.
- **Minimal**: Include only relevant code.
- **Commented**: Explain non-obvious logic.
- **Evidence-labelled**: State whether the example was source-checked, syntax-checked, exercised offline or run in Movian.
- **Realistic**: Show source-backed usage patterns.

#### Example Template

````markdown
## Example: [Descriptive Title]

**Purpose**: What this example demonstrates

**Prerequisites**:
- Required knowledge or setup

**Code**:
```javascript
// Complete, working example
// with explanatory comments
```

**Explanation**:
Step-by-step breakdown of how the code works.

**Expected Output**:
What the user should see when running this example.

**Variations**:
Alternative approaches or modifications.
````

### Diagrams and Visualizations

#### Mermaid Diagrams

Use Mermaid for:

- Architecture diagrams
- Flow charts
- Sequence diagrams
- State diagrams

**Standards**:

- Keep diagrams simple and focused
- Use consistent styling
- Include diagram title
- Provide text description for accessibility

````markdown
**Architecture Overview**:

```mermaid
graph TB
    A[Component A] --> B[Component B]
    B --> C[Component C]
    C --> D[Component D]
```

This diagram shows the data flow from Component A through to Component D.
````

#### Diagram Types

**Architecture Diagrams**:
```mermaid
graph TB
    A[View Files] --> B[GLW Parser]
    B --> C[Widget Tree]
    C --> D[Renderer]
```

**Sequence Diagrams** (illustrative syntax only; not a claim about Movian's runtime lifecycle):
```mermaid
sequenceDiagram
    Plugin->>Core: Register Service
    Core->>Plugin: Confirmation
    User->>Core: Request Content
    Core->>Plugin: Load Content
    Plugin->>Core: Return Data
```

**State Diagrams**:
```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> Ready
    Ready --> Playing
    Playing --> Paused
    Paused --> Playing
    Playing --> [*]
```

### Tables

Use tables for:

- Parameter lists
- Comparison matrices
- Reference data
- Configuration options

**Standards**:

- Include header row
- Align columns appropriately
- Keep tables readable (max 5-6 columns)
- Use line breaks for long content

```markdown
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| url | string | Yes | Target URL for request |
| method | string | No | HTTP method (default: GET) |
| caching | boolean | No | Enables HTTP caching |
| cacheTime | number | No | Minimum cache lifetime in seconds |
```

## Accuracy and Verification

### Source Code Verification

- **Always verify against source code**: Don't rely on assumptions
- **Include source references**: Link to specific files and line numbers
- **Name the source revision**: Cite a commit; include a Movian release only when the behavior is mapped to it
- **Mark accuracy status**: Use indicators for verification level

State what evidence supports a claim: name the source commit for what you read, and name the build for what you tried on a running player (see [Accuracy of these pages](accuracy-tracking.md)). Do not use “verified” as a substitute for a source revision or a runtime result.

### Version Information

Record a source revision and state version applicability only when the source can be mapped to a release:

```markdown
**Source revision**: `08cbfc5fd`

**Version applicability**: Movian <version> (only when confirmed for that release)

**Deprecated**: Deprecated as of Movian <version>; use the verified replacement.

**Experimental**: Mark a feature experimental only when the source or project policy establishes that status.
```

### Testing Requirements

- **Check source claims**: Open the named Movian source revision and confirm the cited behavior.
- **Run repository checks**: Use `make test` for the strict MkDocs build, language checks and offline plugin fixtures.
- **Check links**: The strict build checks internal links; check external links separately.
- **Check code examples**: Use `mdev check js` or `mdev check views` for syntax where applicable. These checks do not prove runtime behavior.
- **Test runtime-dependent behavior**: Use an isolated Movian session and report the build and observed result.
- **Verify file paths**: Confirm source references against the named source checkout and revision.

## Admonitions and Callouts

Use admonitions to highlight important information:

```markdown
!!! note "Note Title"
    Additional information that helps understanding.

!!! tip "Pro Tip"
    Helpful advice for better implementation.

!!! warning "Important"
    Critical information to avoid problems.

!!! danger "Caution"
    Serious warning about potential issues.

!!! example "Example"
    Practical demonstration of concept.

!!! info "Information"
    Supplementary details.
```

**Usage Guidelines**:

- Use sparingly - too many reduce impact
- Choose appropriate type for content
- Keep content concise
- Don't nest admonitions

## Glossary and Terminology

### Using the Glossary

- **Define terms on first use**: Link to glossary entry
- **Use consistent terminology**: Always use the same term for the same concept
- **Add new terms**: Update glossary when introducing new concepts
- **Cross-reference**: Link related terms

### Glossary Entry Format

```markdown
**Term** - Brief definition of the term.

Extended explanation with context and usage. Use additional paragraphs when they help readers.

**Example**: Practical example showing the term in use.

**See Also**: [Related term](../reference/glossary.md)
```

### Common Terms

Refer to [Glossary](../reference/glossary.md) for standard terminology:

- **Movian** - The media player application (not "movian" or "MOVIAN")
- **GLW** - OpenGL Widget system (always capitalized)
- **View Files** - UI definition files with .view extension
- **Plugin** - JavaScript extension (not "plug-in" or "add-on")
- **Skin** - Complete UI theme package
- **Widget** - UI component in GLW system

## Documentation Maintenance

### Update Procedures

1. **Review regularly**: Check documentation against the named source revision.
2. **Update source references**: Replace a commit or line citation when the implementation changes.
3. **Check internal links**: Run `make test`; check external links separately.
4. **Improve clarity**: Refine based on user feedback.
5. **Add examples**: Expand with source-backed use cases.

### Deprecation Process

When documenting deprecated features:

```markdown
!!! warning "Deprecated"
    This API is deprecated as of Movian <version>. Use the replacement confirmed for that release.

    **Migration**: Link to the migration guide for the same API version.

    **Reason**: Explain the source-backed reason for the deprecation.
```

### Change Tracking

- Use Git commit messages to track changes.
- Update `CHANGELOG.md` for notable user-visible documentation changes.
- Note breaking changes prominently.

## Quality Checklist

Before submitting documentation, verify:

### Content Quality
- [ ] Accurate information verified from source code
- [ ] Clear and concise writing
- [ ] Appropriate level of detail for audience
- [ ] Complete examples that work
- [ ] Proper use of technical terminology

### Structure and Format
- [ ] Follows document template
- [ ] Proper heading hierarchy
- [ ] Consistent formatting throughout
- [ ] Code blocks have language specified
- [ ] Tables are properly formatted

### Links and References
- [ ] All internal links work
- [ ] External links are valid
- [ ] Source code references are accurate
- [ ] Cross-references are appropriate
- [ ] Glossary terms are linked

### Technical Accuracy
- [ ] Code examples tested
- [ ] API signatures verified
- [ ] Version information included
- [ ] Accuracy status indicated
- [ ] Deprecation warnings added

### Accessibility
- [ ] Diagrams have text descriptions
- [ ] Tables have headers
- [ ] Links have descriptive text
- [ ] Images have alt text
- [ ] Proper semantic markup

## Tools and Automation

### Validation Tools

Use the targets defined in the repository's root `Makefile`:

- `make build` runs the strict MkDocs build, including configured internal-link validation.
- `make test` runs `make build`, the language checks and the offline plugin fixtures.
- `make test-plugins` runs the three Node-based offline fixtures; it does not start Movian.
- `make dev` starts a local MkDocs preview.

### Running Validation

```bash
# Run the required local checks
make test

# Run only the offline plugin fixtures
make test-plugins
```

`make test` does not verify Movian API claims or execute plugin examples in the player. Check source-dependent details against Movian, and use an isolated runtime test when behavior must be observed.

### Build and Preview

```bash
# Install the pinned dependencies
python3 -m pip install -r requirements.txt

# Preview locally
make dev

# Build the strict static site
make build
```

GitHub Pages deployment is performed by `.github/workflows/deploy-docs.yml` after a change reaches `master`; `mkdocs gh-deploy` is not the publishing workflow.

## Contributing Guidelines

### Contribution Process

1. **Identify gap**: Find missing or outdated documentation
2. **Research**: Analyze source code and existing docs
3. **Draft**: Write documentation following these standards
4. **Review**: Self-review using quality checklist
5. **Test**: Run `make test`; separately source-check and runtime-test examples when their behavior requires it
6. **Submit**: Create pull request with clear description

### Pull Request Standards

**Title Format**: `docs: [section] - Brief description`

**Description Template**:
```markdown
## Changes
- List of changes made
- Files added or modified

## Verification
- [ ] `make test` passed
- [ ] Internal links passed the strict build; external links checked separately
- [ ] Runtime tests, if required, name the build and observed result
- [ ] Source-dependent claims cite the checked source revision

## Related Issues
Fixes #123
```

### Review Criteria

Documentation reviews check for:

- Accuracy and correctness
- Clarity and readability
- Completeness of information
- Adherence to standards
- Quality of examples
- Proper formatting

## Style Guide Summary

### Quick Reference

**DO**:

- ✅ Use active voice
- ✅ Be concise and direct
- ✅ Include working examples
- ✅ Verify against source code
- ✅ Link to related documentation
- ✅ Use consistent terminology
- ✅ Run repository checks and state what they cover
- ✅ Include a source revision and confirmed version applicability when known

**DON'T**:

- ❌ Use passive voice unnecessarily
- ❌ Include untested examples
- ❌ Make assumptions without verification
- ❌ Use inconsistent terminology
- ❌ Skip source code references
- ❌ Overuse emphasis
- ❌ Create orphaned documents
- ❌ Ignore accessibility

## Examples of Good Documentation

### Good API Documentation Example

````markdown
### http.request()

**Purpose**: Make an HTTP request using Movian's `movian/http` module.
Replace the placeholder URL with an endpoint provided by the API being documented; `api.example.com` is not a live test endpoint.

**Syntax**:
```javascript
response = http.request(url, options)
```

The call without a callback is synchronous and blocks until the request completes. Use a callback for asynchronous requests.

**Parameters**:
- `url` (string) - HTTP or HTTPS URL.
- `options` (Object) - Request options, including `method`, `headers`, `postdata`, `args`, `caching`, `cacheTime`, `noFollow` and `noFail`.
- `cacheTime` (number) - Minimum cache lifetime in seconds.

**Returns**:
- A response object with `statuscode`, `headers`, `bytes`, `contenttype` and `toString()`.

**Errors**:
- A synchronous transport failure throws. Without `noFail`, an HTTP error status may also throw; with `noFail: true`, inspect `statuscode`.

**Example**:
```javascript
var http = require('movian/http');
var response = http.request('https://api.example.com/data', {
  headers: { 'Accept': 'application/json' },
  noFail: true
});

if (response.statuscode >= 400) { // 0 and 304 mean a cached answer
  throw new Error('HTTP status ' + response.statuscode);
}

var data = JSON.parse(response.toString());
console.log(data);
```

**Source Reference**: `src/ecmascript/es_io.c:289`; `res/ecmascript/modules/movian/http.js`

**Source revision**: `08cbfc5fd`

**See Also**:
- [HTTP & Networking API Reference](../plugins/api/http-api.md)
- [HTML Parsing](../plugins/api/html-modules-comparison.md)
````

### Good Tutorial Example

````markdown
## Creating a Content Provider Plugin

This guide walks through a small API v2 plugin that registers a service, lists an item, and opens a directory route. It demonstrates navigation; it does not implement video playback.

### Prerequisites

- Basic JavaScript knowledge
- Movian installed and running
- Text editor for code

### Step 1: Create Plugin Directory

Create a new directory for the plugin, with these two files:

```
my-video-plugin/
├── plugin.json
└── index.js
```

### Step 2: Define Plugin Manifest

Create `plugin.json` with basic metadata:

```json
{
  "id": "my-video-plugin",
  "version": "1.0.0",
  "title": "My Video Plugin",
  "synopsis": "Provides video content",
  "author": "Your Name",
  "homepage": "https://example.com",
  "type": "ecmascript",
  "apiversion": 2,
  "file": "index.js"
}
```

### Step 3: Register Service and Routes

Save this complete entry file as `index.js`:

```javascript
var service = require('movian/service');
var page = require('movian/page');

service.create("My Videos", "myvideos:start", "video", true,
  "skin://icons/ic_videocam_48px.svg");

new page.Route("myvideos:start", function(page) {
  page.type = "directory";
  page.metadata.title = "My Videos";
  page.appendItem("myvideos:video:1", "directory", {
    title: "Sample Video 1",
    icon: "skin://icons/ic_videocam_48px.svg"
  });
  page.loading = false;
});

new page.Route("myvideos:video:(.*)", function(page, id) {
  page.type = "directory";
  page.metadata.title = "Video " + id;
  page.appendPassiveItem("label", null, {
    title: "Selected video " + id
  });
  page.loading = false;
});
```

### Step 4: Run the Plugin

1. Start Movian with the plugin directory: `movian -p /path/to/my-video-plugin`.
2. Navigate to "My Videos" in the main menu.
3. Open "Sample Video 1" and confirm the route displays its title and label.
4. This example lists and opens an item; add a real `videoparams:` source separately to implement playback.

### Next Steps

- Add video playback functionality with a verified `videoparams:` source.
- Implement search feature using the page API.
- Add settings for customization.

See [Page API](../plugins/api/page-api.md) and [HTTP & Networking API Reference](../plugins/api/http-api.md) for further details.
````

## Conclusion

Following these documentation standards ensures that the Movian documentation remains:

- **Consistent**: Uniform style and structure throughout
- **Accurate**: Verified against source code
- **Maintainable**: Easy to update and extend
- **Accessible**: Clear and understandable for all audiences
- **Professional**: High-quality technical documentation

When in doubt, refer to existing high-quality documentation as examples, and always prioritize clarity and accuracy over brevity.

## See Also

- [Glossary](../reference/glossary.md) - Standard terminology
- [Accuracy Tracking](accuracy-tracking.md) - Verification status
- [Referring to the source](source-references.md) - How to cite source files
- [Contributing Guide](../CONTRIBUTING.md) - How to contribute
