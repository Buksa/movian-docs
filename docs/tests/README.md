# Offline checks

From the `movian-docs` checkout with Node 22, run the following on the trusted examples. No npm install or player needed.

```sh
node scripts/test_plugin_lab.js
node scripts/test_settings_lab.js
node scripts/test_templates.js
```

The fixtures exercise paging, a setting, navigation, search and simulated HTTP success and failure. They cannot prove network access, installation, persistence or rendering. For the site, install `requirements.txt` in a Python virtual environment and run `make test` (strict build, language checks and fixtures). [Live checks](../ai-handbook/devkit.md).
