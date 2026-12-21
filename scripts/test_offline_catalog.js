'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.resolve(__dirname, '../examples/offline-catalog');
const manifest = JSON.parse(fs.readFileSync(path.join(root, 'plugin.json'), 'utf8'));
assert.equal(manifest.type, 'ecmascript');
assert.equal(manifest.apiversion, 2);
assert.equal(manifest.file, 'main.js');

const routes = [];
const services = [];
const modules = {
    'movian/page': { Route: function (pattern, handler) {
        routes.push({ match: new RegExp('^' + pattern), handler });
    } },
    'movian/service': { create: function (...args) { services.push(args); } }
};
const source = fs.readFileSync(path.join(root, manifest.file), 'utf8');
vm.runInNewContext(source, {
    Plugin: { id: manifest.id },
    require(name) {
        assert.ok(Object.hasOwn(modules, name), 'unexpected module: ' + name);
        return modules[name];
    }
}, { filename: manifest.file, timeout: 1000 });

const home = manifest.id + ':start';
const details = manifest.id + ':details';
assert.deepEqual(services, [['Docs Offline Catalog', home, 'video', true]]);
assert.equal(routes.length, 2);
for (const [url, title, next, label] of [
    [home, 'Docs Offline Catalog', details, 'Open details'],
    [details, 'Docs Catalog Details', home, 'Back to catalog']
]) {
    const matched = routes.filter(route => route.match.test(url));
    assert.equal(matched.length, 1);
    assert.ok(!matched[0].match.test(url + '-typo'));
    const rows = [];
    const p = {
        metadata: {}, loading: true,
        appendItem(uri, type, md) { rows.push([uri, type, md.title]); }
    };
    matched[0].handler(p);
    assert.equal(p.type, 'directory');
    assert.equal(p.metadata.title, title);
    assert.equal(p.loading, false);
    assert.deepEqual(rows, [[next, 'directory', label]]);
}
console.log('offline catalog: two routes and reciprocal items passed');
