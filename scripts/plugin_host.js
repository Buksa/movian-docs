'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

function load(folder, extraModules = {}) {
    const dir = path.join(__dirname, '../docs', folder);
    const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'plugin.json'), 'utf8'));
    assert.equal(manifest.apiversion, 2);
    assert.equal(manifest.type, 'ecmascript');
    const routes = [];
    let search;
    const services = [];
    const modules = {
        'movian/page': {
            Route: function (pattern, handler) { routes.push([new RegExp('^' + pattern), handler]); },
            Searcher: function (title, icon, handler) { search = handler; }
        },
        'movian/service': { create(...args) { services.push(args); } },
        ...extraModules
    };
    const source = fs.readFileSync(path.join(dir, manifest.file), 'utf8');
    assert.doesNotMatch(source, /=>|`|\b(?:let|const|class)\b/, `${folder}: use ES5 syntax`);
    vm.runInNewContext(source, {
        Plugin: { id: manifest.id + '@dev', manifest: JSON.stringify(manifest) },
        require(name) { assert.ok(Object.hasOwn(modules, name)); return modules[name]; }
    }, { timeout: 1000 });
    const start = manifest.id + ':start';
    assert.deepEqual(services, [[manifest.title, start, manifest.category, true]]);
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

module.exports = { load, screen };
