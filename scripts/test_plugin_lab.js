'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const dir = path.resolve(__dirname, '../docs/plugins/examples/lab');
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'plugin.json'), 'utf8'));
assert.equal(manifest.apiversion, 2);
assert.equal(manifest.type, 'ecmascript');
const routes = [];
const services = [];
const modules = {
    'movian/page': {Route: function (pattern, handler) { routes.push([new RegExp('^' + pattern), handler]); }},
    'movian/service': {create: function (...args) { services.push(args); }}
};
vm.runInNewContext(fs.readFileSync(path.join(dir, manifest.file), 'utf8'), {
    require(name) { assert.ok(Object.hasOwn(modules, name)); return modules[name]; },
    Plugin: {id: manifest.id + '@dev', manifest: JSON.stringify(manifest)}
}, {timeout: 1000});
const prefix = manifest.id + ':';
assert.equal(new URL(prefix + 'start').protocol, 'docslab:');
assert.deepEqual(services, [['Offline Catalog Lab', prefix + 'start', 'video', true]]);
function open(url) {
    for (const [pattern, handler] of routes) {
        const match = pattern.exec(url);
        if (!match) continue;
        const page = {
            metadata: {}, rows: [], loading: true,
            appendItem(uri, type, md) { this.rows.push(md.title); },
            error(message) { this.errorMessage = message; this.type = 'openerror'; this.loading = false; }
        };
        handler(page, ...match.slice(1));
        return page;
    }
    throw new Error('No route for ' + url);
}
const first = open(prefix + 'start');
assert.equal(first.loading, false);
assert.deepEqual(first.rows, ['Show sample error', 'Alpha', 'Bravo']);
assert.equal(first.paginator(), false);
assert.equal(first.paginator(), false);
assert.deepEqual(first.rows, ['Show sample error', 'Alpha', 'Bravo', 'Charlie']);
assert.deepEqual(open(prefix + 'start').rows, ['Show sample error', 'Alpha', 'Bravo']);
assert.equal(open(prefix + 'item:Charlie').metadata.title, 'Charlie');
assert.throws(() => open(prefix + 'item:Unknown'), /No route/);
assert.equal(open(prefix + 'failure').type, 'openerror');
assert.equal(open(prefix + 'failure').loading, false);
console.log('Offline catalog: paging, dedup, reopen, details, error passed');
