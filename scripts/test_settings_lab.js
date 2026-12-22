'use strict';
const assert = require('node:assert/strict');
const { load } = require('./plugin_host');

let toggle;
function globalSettings(id, title) {
    assert.equal(id, 'docssettingslab');
    assert.equal(title, 'Offline Settings Lab');
    this.createBool = function (key, label, fallback, handler, persistent) {
        assert.equal(key, 'showBonus');
        assert.equal(label, 'Show bonus item');
        assert.equal(persistent, true);
        toggle = handler;
        handler(fallback);
    };
}

const { open, start } = load('ai-handbook/examples/settings-lab', { 'movian/settings': { globalSettings } });
assert.equal(new URL(start).protocol, 'docssettingslab:');
const standard = ['docssettingslab:details:standard', 'directory', 'Standard'];
const home = open(start);
assert.equal(home.type, 'directory');
assert.deepEqual(home.rows, [standard]);
toggle(true);
const enabled = open(start);
assert.deepEqual(enabled.rows, [standard, ['docssettingslab:details:bonus', 'directory', 'Bonus']]);
const detail = open(enabled.rows[1][0]);
assert.equal(detail.type, 'directory');
assert.equal(detail.metadata.title, 'Bonus details');
toggle(false);
assert.deepEqual(open(start).rows, [standard]);
assert.throws(() => open('docssettingslab:details:arbitrary'), /No route/);
console.log('Offline settings catalog: default, toggle, reopen and details passed');
