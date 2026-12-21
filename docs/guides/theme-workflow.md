# Theme development workflow

Clone or copy a compatible skin only within its license terms. A C skin
uses assets, globals, templates and macros from its own revision; do not
assume it works unchanged on Go. Pick one page and capture a baseline.
Change a widget, compare with a static fixture, and exercise navigation
back to the previous page. Verify font fallback, RTL where applicable,
scaling and empty model states. Test the entire skin only after the
small change is understood.

[Skin structure](../ui/theming/skin-structure.md) · [Preview](debugging-view-files.md).
