# Movian developer documentation

This community documentation maps the Movian variants, explains the
current SDK and DevKit workflow, and provides a tested offline starter plugin.

- [Read the site](https://buksa.github.io/movian-docs/)
- [Choose a runtime](docs/installation/README.md)
- [Build a first plugin](docs/guides/building-first-plugin.md)
- [Browse the plugin API](docs/plugins/api/README.md)
- [Install and use SDK + DevKit](docs/guides/current-devkit.md)
- [Review source versions and verification scope](docs/meta/current-status.md)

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

## Build and validate the site

Use Python 3.11 (as in CI). Node 22 or newer runs the offline example test;
no Node packages or Movian checkout are needed for that test.

```sh
git clone https://github.com/Buksa/movian-docs.git
cd movian-docs
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
make test
python -m mkdocs serve
```

This tests the static site and the sample's route callbacks. Use the
[SDK and a chosen runtime](docs/guides/current-devkit.md) for analyzer
and real player checks. Publish only through the existing Pages workflow
on `master`.

### Current guides and older URLs

Older duplicate or unverified prose was replaced with topic-specific
links to maintained guides. Older URLs still render and include a link
to the previous text in Git. The
[per-document inventory](scripts/docs-inventory.json) records current
pages, moved topics and repository-only records. Details and build
evidence are in [source and verification scope](docs/meta/current-status.md).

## 📄 License

This documentation is licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).

The Movian media player itself is licensed under GNU General Public License v3.0.
