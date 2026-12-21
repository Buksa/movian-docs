# Current documentation gate; historical Node tools are still callable
# through package.json where the underlying script exists.
PYTHON ?= python3

.PHONY: help install dev build test check clean

help:
	@printf '%s\n' 'make install  Install docs dependencies into the active environment' \
		'make dev      Serve the site locally' \
		'make build    Build MkDocs with strict link validation' \
		'make test     Build and check rendered pages' \
		'make clean    Remove generated site/'

install:
	$(PYTHON) -m pip install -r requirements.txt

dev:
	$(PYTHON) -m mkdocs serve

build:
	$(PYTHON) -m mkdocs build --strict

test check: build
	$(PYTHON) scripts/check_docs.py site
	node scripts/test_offline_catalog.js

clean:
	rm -rf site/
