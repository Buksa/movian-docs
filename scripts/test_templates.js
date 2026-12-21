'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

function load(folder, request) {
    const dir = path.join(__dirname, '../docs/examples-templates/project-templates', folder);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'plugin.json'), 'utf8'));
    assert.equal(manifest.apiversion, 2);
    assert.equal(manifest.type, 'ecmascript');
    const routes = [];
    let search;
    let service;
    const modules = {
        'movian/page': {
            Route: function (pattern, handler) { routes.push([new RegExp('^' + pattern), handler]); },
            Searcher: function (title, icon, handler) { search = handler; }
        },
        'movian/service': { create(...args) { service = args; } },
        'movian/http': { request }
    };
    vm.runInNewContext(fs.readFileSync(path.join(dir, manifest.file), 'utf8'), {
        Plugin: { id: manifest.id + '@dev', manifest: JSON.stringify(manifest) },
        require(name) { assert.ok(Object.hasOwn(modules, name)); return modules[name]; }
    }, { timeout: 1000 });
    const start = manifest.id + ':start';
    assert.deepEqual(service, [manifest.title, start, 'video', true]);
    function open(url) {
        for (const [pattern, handler] of routes) {
            const match = pattern.exec(url);
            if (!match) continue;
            const p = screen();
            handler(p, ...match.slice(1));
            assert.equal(p.loading, false);
            return p;
        }
        throw new Error('No route for ' + url);
    }
    return { open, start, search };
}

function screen() {
    return {
        rows: [], metadata: {}, loading: true,
        appendItem(url, type, md) { this.rows.push([url, type, md.title]); },
        error(message) { this.type = 'openerror'; this.loading = false; this.message = message; }
    };
}

test('basic: service, Forest and return', () => {
    const { open, start } = load('basic-plugin');
    const home = open(start);
    assert.equal(home.type, 'directory');
    assert.equal(home.metadata.title, 'My shelf');
    assert.deepEqual(home.rows, [['docsbasic:forest', 'directory', 'Forest']]);
    const detail = open(home.rows[0][0]);
    assert.equal(detail.metadata.title, 'Forest');
    assert.equal(detail.rows[0][0], start);
    assert.throws(() => open(start + 'extra'), /No route/);
});

test('provider: offline browsing and search, optional HTTP success and errors', () => {
    let reply;
    const calls = [];
    const { open, search, start } = load('content-provider', (url, options) => {
        calls.push([url, options?.noFail]);
        if (!reply) throw new Error('offline');
        return reply;
    });
    const home = open(start);
    assert.deepEqual(home.rows, [
        ['docsprovider:Oak', 'directory', 'Oak'],
        ['docsprovider:Pine', 'directory', 'Pine'],
        ['docsprovider:remote', 'directory', 'Fetch sample (online)']
    ]);
    for (const [url, , title] of home.rows.slice(0, 2)) {
        const detail = open(url);
        assert.equal(detail.metadata.title, title);
        assert.equal(detail.rows[0][0], start);
    }
    for (const query of ['oak', 'OAK', 'zzz']) {
        const results = screen();
        search(results, query);
        assert.deepEqual(results.rows, query === 'zzz' ? [] : [home.rows[0]]);
    }
    assert.deepEqual(calls, []);
    const remote = home.rows[2][0];
    assert.equal(open(remote).message, 'Cannot load sample');
    assert.deepEqual(calls, [['https://jsonplaceholder.typicode.com/posts/1', true]]);
    reply = { statuscode: 403, toString: () => '{"title":"Denied"}' };
    assert.equal(open(remote).message, 'Request failed');
    for (const text of ['bad', '{}', '{"title":" "}']) {
        reply = { statuscode: 200, toString: () => text };
        assert.equal(open(remote).type, 'openerror');
    }
    reply = { statuscode: 200, toString: () => '{"title":"Example"}' };
    assert.equal(open(remote).metadata.title, 'Example');
});
