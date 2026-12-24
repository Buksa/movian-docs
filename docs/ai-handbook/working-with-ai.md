# Work with an AI agent

## Give it a test, not just an idea

> Start with [My shelf](first-plugin.md). Add River after Pine forest. No network. Show the diff and check JS. Repeat the first lesson’s private `shelf` session and verify that selecting Pine forest still opens `myshelf:forest`. Open `myshelf:start` again with the first row focused. Run `mdev key --name shelf Down`, then `mdev key --name shelf Activate`. After the screen changes, show `mdev props --name shelf global/navigators/current/currentpage/url` returning `myshelf:river` and a screenshot titled River. Do not open the detail addresses directly. Show the fresh log, stop the session and report skipped steps. Do not publish.

## Give it source material

Point the agent to [SDK skills](https://github.com/Buksa/movian-plugin-sdk/tree/24352f4/plugins/movian/skills), each in `plugins/movian/skills/NAME/SKILL.md`. Ask it to read `shape` for files, `authoring` for ES5 patterns, `api` for signatures, `run` for commands and `verify` for evidence. Add `view` only for `.view` work.

Use the [basic template](examples/basic-plugin/README.md) for two screens, [provider](examples/content-provider/README.md) for search and HTTP. For a larger catalog the SDK shim offers `mdev pagination --demo ./pagerdemo` in a new directory. Do not paste its custom view into a stock list.

## Catch common mistakes

- `plugin.addURI` or `plugin.createService`? Reject legacy code. Ask for API 2, explicit imports and `new page.Route`.
- `item.onSelect`, browser `fetch` or an unfamiliar call? Ask for the exact [wrapper](../reference/api-index.md) and signature, not a plausible explanation. Syntax checks cannot catch a missing export.
- “It works” with only a green test? Ask to compare actual title, rows and errors against the brief. Make one change and repeat.
- “Movian cannot do that”? Treat it like any other claim. Ask for the file and line that prove it, or the word *unknown*. A search that found nothing is not proof.
- “It does not work here”? Ask to run a known good example the same way first. If that fails too, the test is broken, not the plugin.
- “I added a test”? Ask to undo the fix for a moment and run the test again. It must fail. A test that passes without the fix checks nothing.

## If the agent keeps failing

Do not just repeat the request. Read what it actually did, then change one of these:

1. **A smaller job.** One screen or one error at a time.
2. **The tool.** Give the exact command that shows the result, such as `mdev shot`, after trying it yourself.
3. **An example.** Point to a page here with code close to what you need.

Move to a stronger model only after that.

## Independent review

Send only the brief, diff and sanitized evidence to a **different AI vendor**, not another chat with the author. Ask: *Which requirement fails? Give a reproducer and source line. Separate observed failures from guesses. Do not edit.* Reproduce findings before accepting fixes: some will be wrong or already fixed. [Package only reviewed files](packaging.md).
