# Movian Documentation

Developer documentation for Movian: plugins, GLW views and skins, media,
architecture and building from source.

New to plugins? The [AI Handbook](docs/ai-handbook/README.md) shows how to build
one with an AI agent and check the result yourself.

**Languages:** [English](https://buksa.github.io/movian-docs/) ·
[Русский](https://buksa.github.io/movian-docs/ru/).
English is the full reference. The Russian edition has its own
navigation and translations of the core workflow, labs, and prompts;
untranslated articles are clearly marked and remain readable in English.

- [Prepare a test player](docs/ai-handbook/setup.md)
- [Use DevKit and the SDK](docs/ai-handbook/devkit.md)
- [Build an offline plugin](docs/ai-handbook/catalog-lab.md)
- [Use AI with testable prompts](docs/ai-handbook/working-with-ai.md)
- [Check sources and scope](docs/ai-handbook/sources.md)

## ⚠️ Disclaimer

This is a personal, experimental hobby project created
for educational and research purposes.

I am not a professional software developer.
This project is developed with extensive assistance
from AI coding tools and agents.

The software may contain bugs, incomplete features,
security vulnerabilities, and unexpected behavior.

- Provided "AS IS", without any warranties.
- Use at your own risk.
- No guarantees of stability, security, or compatibility.
- No obligation to provide support, maintenance, or updates.
- Always back up your data before using this software.

To the fullest extent permitted by applicable law,
the author accepts no liability for any damages or
data loss resulting from the use of this software.

Contributions, improvements, and feedback are welcome.

## Build and validate

Use Python 3.11 as in the workflow, and Node 22 or later for the fixture
tests. Use a virtual environment:

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
make test
python -m mkdocs serve
```

The documentation gate checks both MkDocs languages in strict mode,
the language switcher and fallbacks, site downloads, two labs and both
project templates. Run `make test-plugins` for just the Node fixtures.
To translate a page, add a sibling `name.ru.md` alongside `name.md`.
Keep example files shared, link to unsuffixed Markdown paths, and keep
existing section IDs when translating headings. Language navigation is
configured in `mkdocs.yml`. No player is installed or started. Use [DevKit](docs/ai-handbook/devkit.md)
and a named player for real UI and playback tests.

Published GitHub Pages serves the master branch's reviewed workflow output.
Preview a branch separately; don't deploy directly from an unrelated branch.

## 📄 License

This documentation is licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).

The Movian media player itself is licensed under GNU General Public License v3.0.
