PYTHON ?= python3

.PHONY: install dev build test test-plugins clean
install:
	$(PYTHON) -m pip install -r requirements.txt

dev:
	$(PYTHON) -m mkdocs serve

build:
	$(PYTHON) -m mkdocs build --strict

test: build
	$(PYTHON) scripts/test_i18n.py
	$(PYTHON) scripts/test_lists.py
	$(MAKE) test-plugins

test-plugins:
	node scripts/test_plugin_lab.js
	node scripts/test_settings_lab.js
	node scripts/test_templates.js

clean:
	rm -rf site
