PYTHON ?= python3
# The .venv from `make install` when there is one, else the caller's Python.
VENV_PYTHON = $(or $(wildcard .venv/bin/python),$(PYTHON))

.PHONY: install dev build test test-snippets test-sources test-plugins clean
install:
	# --without-pip: Debian and Ubuntu ship venv without ensurepip.
	$(PYTHON) -m venv --without-pip .venv
	$(PYTHON) -m pip --python .venv/bin/python install -r requirements.txt
	npm ci

dev:
	$(VENV_PYTHON) -m mkdocs serve

build:
	$(VENV_PYTHON) -m mkdocs build --strict

test: test-snippets build
	$(VENV_PYTHON) scripts/test_i18n.py
	$(VENV_PYTHON) scripts/test_lists.py
	$(MAKE) test-plugins

test-snippets:
	node scripts/test_snippets.js
	$(PYTHON) scripts/test_shrink.py
	$(PYTHON) scripts/check_source_refs.py --self-test

# Needs the network, or CORE=path/to/a/Buksa/movian/clone.
test-sources:
	$(PYTHON) scripts/check_source_refs.py $(CORE)

test-plugins:
	node scripts/test_plugin_lab.js
	node scripts/test_settings_lab.js
	node scripts/test_templates.js

clean:
	rm -rf site
