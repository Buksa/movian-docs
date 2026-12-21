# Your first plugin with AI: My shelf

## 1. Give the agent a small job

Finish [setup](devkit.md). In `movian-work`, paste this into your coding agent:

> Before writing code, read the five files `movian-plugin-sdk/plugins/movian/skills/{shape,authoring,api,run,verify}/SKILL.md` in this workspace.
>

> Copy only plugin.json and main.js from movian-docs/docs/examples-templates/project-templates/basic-plugin into a new folder my-shelf. Make an offline shelf named My shelf. Use the ID myshelf. The only row, Forest, opens myshelf:forest with the title Forest and a link to myshelf:start. Keep the service and home title My shelf. Use ES5, API v2, require('movian/page'), new page.Route and movian/service. No network, settings or custom view. Show the two files and stop before launch.

No checkout? Save [plugin.json](../examples-templates/project-templates/basic-plugin/plugin.json) and [main.js](../examples-templates/project-templates/basic-plugin/main.js) in the new folder and ask for the same changes there.

## 2. Read just the labels

`plugin.json` is the identity card. Find `"id": "myshelf"`, `"file": "main.js"` and `"apiversion": 2`. In `main.js` look for both screen names. A **route** is the address that opens a screen. The service points at `myshelf:start`; the Forest row leads to the other address. Ask the agent to explain any extra file.

## 3. Inspect the result

Set the working directory to `movian-work/my-shelf` for **every** command below. Stop on errors. After `mdev run`, look for `"ready_verified":true` before continuing. Use fresh picture names on repeat runs.

```sh
mdev check js main.js
mdev run --name shelf --display :191 -p .
mdev open --name shelf myshelf:start
mdev props --name shelf global/navigators/current/currentpage/model/metadata
mdev shot --name shelf --out ../shelf.png
mdev key --name shelf Activate
mdev props --name shelf global/navigators/current/currentpage/url
mdev shot --name shelf --out ../forest.png
mdev log --name shelf --tail 40
```

Open both pictures yourself. Expect **My shelf** with one **Forest** row, then **Forest** with a return row. `Activate` selects the row. Once the screen changes, the second `props` command must show `myshelf:forest`. Opening that address directly would bypass a broken link. If the URL or picture is wrong, [diagnose it](debugging-plugins.md) and stop your session.

## 4. Make one visible change

While on the detail screen, ask: **Change only the row label Forest to Pine forest. Keep its address and detail title.** Then:

```sh
mdev reload --name shelf --js
mdev open --name shelf myshelf:start
mdev shot --name shelf --out ../changed.png
mdev stop --name shelf
```

Compare `shelf.png` with `changed.png`. If reload failed, stop, start again and repeat the checks. Give the diff and observations to [a reviewer from another AI vendor](ai-assisted-development.md).

## Optional: check M7

The lesson ends with a test session. It does not cover installing the plugin in your own player. If you already have a compatible Linux [M7](../reference/glossary.md) build with its resources, repeat the checks with `--binary /full/path` added to `mdev run`, replacing `/full/path` with the executable’s absolute path. Keep the two builds’ results separate.
