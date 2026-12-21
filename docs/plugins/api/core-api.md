# Host globals and declarations

On the reviewed C runtime, `Plugin` supplies manifest identity and
paths, `Core` supplies host facilities, and `require()` resolves
Movian modules. Neither Node nor a browser DOM is present. An example
that uses Node's `Buffer`, built-in packages or promises is not a
portable ES5 plugin recipe.

Use SDK `mdev types` with a matching core and keep all shipped JS in the
editor's check set. `typefloor` checks that important shapes actually
reject a bad member. A generated declaration may still describe a
different runtime or contain loose types; check source and one runtime
case before relying on a new method. In particular a TypeScript compile
doesn't run plugin code.

[Generated types](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/generated/movian-api.d.ts) ·
[SDK API skill](https://github.com/Buksa/movian-plugin-sdk/blob/main/plugins/movian/skills/api/SKILL.md).
