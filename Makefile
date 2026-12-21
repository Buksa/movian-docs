PYTHON ?= python3

.PHONY: install dev build test clean
install:
	$(PYTHON) -m pip install -r requirements.txt

dev:
	$(PYTHON) -m mkdocs serve

build:
	$(PYTHON) -m mkdocs build --strict

test: build
	$(PYTHON) scripts/test_i18n.py
	node scripts/test_plugin_lab.js
	node scripts/test_settings_lab.js

clean:
	rm -rf site
