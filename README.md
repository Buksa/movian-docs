# Movian developer documentation

This community documentation maps the Movian variants, explains the
current SDK and DevKit workflow, and preserves the historical C reference.

- [Read the site](https://buksa.github.io/movian-docs/)
- [Choose a runtime](docs/installation/README.md)
- [Develop a plugin](docs/plugins/README.md)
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

Use Python 3.11 (as in CI) and an isolated environment. Node and a Movian
checkout are not required for this documentation gate.

```sh
git clone https://github.com/Buksa/movian-docs.git
cd movian-docs
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
python -m mkdocs build --strict
python scripts/check_docs.py site
python -m mkdocs serve
```

Open the address printed by `mkdocs serve`. The check covers generated
pages and internal links, not external services or runtime behavior.
Publish through the existing GitHub Pages workflow, not `mkdocs gh-deploy`.
See [CONTRIBUTING.md](CONTRIBUTING.md) for how to update the current set.

### Current versus historical

Current guides identify the runtime and link to versioned project sources.
Historical pages stay at their existing addresses and carry a warning in
the generated site. Their old commands, examples and test reports should
not be used as current guarantees. The [status page](docs/meta/current-status.md)
describes what is checked and what is not.

## 📄 License

This documentation is licensed under [Creative Commons Attribution 4.0 International](https://creativecommons.org/licenses/by/4.0/).

The Movian media player itself is licensed under GNU General Public License v3.0.
