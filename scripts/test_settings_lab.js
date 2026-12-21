'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const dir = path.resolve(__dirname, '../docs/plugins/examples/settings-lab');
const manifest = JSON.parse(fs.readFileSync(path.join(dir, 'plugin.json'), 'utf8'));
assert.equal(manifest.apiversion, 2);
const routes = [];
const services = [];
let toggle;
const modules = {
    'movian/page': { Route: function (pattern, handler) {
        routes.push([new RegExp('^' + pattern), handler]);
    } },
    'movian/service': { create(...args) { services.push(args); } },
    'movian/settings': { globalSettings: function (id, title) {
        assert.equal(id, manifest.id);
        assert.equal(title, 'Offline Settings Lab');
        this.createBool = function (key, label, fallback, handler, persistent) {
            assert.equal(key, 'showBonus');
            assert.equal(label, 'Show bonus item');
            assert.equal(persistent, true);
            toggle = handler;
            handler(fallback);
        };
    } }
};
vm.runInNewContext(fs.readFileSync(path.join(dir, manifest.file), 'utf8'), {
    Plugin: { id: manifest.id + '@dev', manifest: JSON.stringify(manifest) },
    require(name) { assert.ok(Object.hasOwn(modules, name)); return modules[name]; }
}, { timeout: 1000 });
const base = manifest.id + ':';
assert.equal(new URL(base + 'start').protocol, 'docssettingslab:');
assert.deepEqual(services, [['Offline Settings Lab', base + 'start', 'other', true]]);
function open(suffix) {
    const uri = base + suffix;
    for (const [pattern, handler] of routes) {
        const match = pattern.exec(uri);
        if (!match) continue;
        const rows = [];
        const page = {
            metadata: {}, loading: true, rows,
            appendItem(next, type, md) { rows.push([next, type, md.title]); }
        };
        handler(page, ...match.slice(1));
        assert.equal(page.type, 'directory');
        assert.equal(page.loading, false);
        return page;
    }
    throw new Error('No route for ' + uri);
}
assert.deepEqual(open('start').rows, [[base + 'details:standard', 'directory', 'Standard']]);
toggle(true);
assert.deepEqual(open('start').rows, [
    [base + 'details:standard', 'directory', 'Standard'],
    [base + 'details:bonus', 'directory', 'Bonus']
]);
assert.equal(open('details:bonus').metadata.title, 'Bonus details');
toggle(false);
assert.equal(open('start').rows.length, 1);
assert.throws(() => open('details:arbitrary'), /No route/);
console.log('Offline settings catalog: default, toggle, reopen and details passed');
