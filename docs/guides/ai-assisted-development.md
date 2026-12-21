# AI-assisted Movian plugin development

Use an AI assistant to find a reference implementation, draft a small patch,
build fixtures, or review edge cases. It cannot determine which player build
your plugin actually works on. Name the target first, then check syntax, code
behavior, and the result in the player separately.

## What to give the assistant

- The plugin path and its `plugin.json`, plus one reproducible scenario.
- The exact player: C Movian 6, a specific M7 build, or Movian Go. Ask for
  independent results if supporting two runtimes. Use API v2 and ES5.1 for shared code.
- The relevant source checkout. Ask for a file, symbol, and revision for any
  disputed API signature. Node.js behavior is not an API reference for Movian.
- Small local fixtures, such as three JSON rows. Keep provider keys, real cookies,
  account data, and environment dumps out of the prompt.
- Boundaries: preserve plugin IDs, published routes, and settings unless there is
  a specific reason to change them. Do not add dependencies, push, or publish.

Work in this order: **contract → small patch → negative test → runtime check →
report**. Validate the first screen before commissioning a whole plugin.
Use the [DevKit guide](devkit.md) and the [offline plugin lab](plugin-lab.md).

## Prompt 1: Start an offline catalog

```text
Build a small offline Movian plugin in this checkout with API v2 and ES5.1.
Target runtime: [exact C Movian/M7 or Go build].

Create plugin.json and the entry JS file. Register one service and two distinct
routes: a catalog and an item detail page. Populate the catalog with three
fixture rows. Open one row and return from its detail page. Use movian/service
and movian/page. Do not use the network, CSS, browser DOM, or Node dependencies
inside the plugin. Verify the signatures in source. Settle loading on both routes.

Acceptance: three catalog rows, the expected detail title, and no duplicates on
Back. Run mdev check js. If the player is available, test through a disposable
named session; otherwise report offline-only evidence and list the steps
needed for a live run. List the changed files.
```

If you then add video, use one authorized local sample first. Opening the
detail route and starting playback are different checks.

## Prompt 2: Provider, search, and pagination

```text
Add provider and pagination logic to an existing API-v2 ES5.1 catalog in a
small module. Start against fixtures/*.json: first page, next page with one
duplicate and one new ID, empty page with continuation, final page, and error.
Do not add API keys.

Keep the plugin ID, public route and saved settings format. Map provider entries
to Movian rows in one place. Allow one active request per page generation.
Advance the cursor on success, count rows only after appending, and prevent
late replies from updating a closed page. Do not assume M7 and Go agree.

Acceptance: a repeat adds no duplicate; one new row does not stop pagination;
a failure can be retried; the final page stops new requests; Back/reopen does
not revive a stale request. If there is search, also test that the older response
can arrive after the newer one. Report the fixture results separately from
whether real GLW demands more rows.
```

The SDK's offline M7 demonstration is `mdev pagination --demo ./pagerdemo`.
It belongs to the **SDK shim**, not standalone DevKit. The demo does not
prove that a provider or Movian Go behaves the same way.

## Prompt 3: GLW layout and remote focus

```text
Update a Movian plugin GLW view to handle long titles, missing posters, and
focus on the last row. Change only views/ and a local fixture unless the
existing JS contract demonstrably needs to change.

Show the actual properties and the cloner's $self scope first. Do not use
HTML/CSS or invent widget and attribute names. Check them in the target
source or a working skin. Keep includes and images in known local paths.
Do not widen file access.

Acceptance: mdev check views passes. Use mdev preview with a JSON fixture
in a named session. Capture before/after images at the same viewport. Test
the remote or equivalent controls, Back/reopen, and missing artwork separately.
Do not report a visual fix based only on the parser.
```

For a carousel or rounded poster, start with a supported widget and attribute.
Check whether the **image** is actually clipped against a contrasting backdrop;
an SVG backdrop can be rounded while the poster remains square. Repeat on each target.

## Prompt 4: Compatibility review and migration

```text
Review the proposed change for [exact C Movian/M7 build] and [Movian Go version
or commit]. Do not edit files at first.

List each relevant symbol or call, its exact source file and revision, what
is confirmed for C, what is confirmed for Go, and what was not checked.
Review API-v2 manifest, ES5.1, require, argument shapes, lifecycle, network
errors and Back. Do not mix legacy this.addURI/this.createService with API
v2, or count a Node test or C analyzer as evidence on Go.

Propose the smallest change and one negative test that exposes the problem
before the fix. Check old published URLs, plugin ID, and saved settings
separately. State any unrun checks and which build would be needed.
```

For a video catalog, test an old bookmark after upgrading and resume after
a temporary stream URL changes for the same episode. Opening a new page
successfully tests neither.

## Prompt 5: Reproduce a late callback after Back

```text
Sometimes the catalog spinner remains active after Back, or a late reply
fills a closed page. Do not rewrite the plugin. Use a controllable delayed
response: open route → start loading → Back → resolve response → reopen.
Find who owns page/loading and when the callback loses permission to
publish. Show the expected properties and the before/after results.
If you need a log, use a disposable session and exclude keys, cookies
and authorization headers. If you cannot reproduce the problem, do not guess a fix.
```

## How to read the assistant's report

| Result | What it actually establishes |
| --- | --- |
| JS and GLW passed analysis | The analyzer accepted the files. It did not resolve modules, run the player, or render. |
| Node fixture passed | Logic worked against a fake host, not necessarily the real bridge. |
| Route opened with the expected property/title | The scenario worked on this build. No decoder was tested. |
| Screenshot captured and inspected | That frame was rendered. Remote focus and Back are separate checks. |
| Fresh JS reload result for the specific plugin | The plugin reloaded in this session. A page refresh by itself does not prove it. |

Ask for source evidence for unknown methods or a design that avoids them.
Ask for separate rows for separate targets. The [DevKit guide](devkit.md)
has commands and reporting guidance.
