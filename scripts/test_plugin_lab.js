'use strict';
const assert = require('node:assert/strict');
const { load } = require('./plugin_host');

const { open, start } = load('ai-handbook/examples/lab');
assert.equal(new URL(start).protocol, 'docslab:');
const first = open(start);
const titles = page => page.rows.map(row => row[2]);
const initial = ['Show sample error', 'Alpha', 'Bravo'];
assert.deepEqual(titles(first), initial);
assert.equal(first.paginator(), false);
assert.equal(first.paginator(), false);
assert.deepEqual(titles(first), [...initial, 'Charlie']);
assert.deepEqual(titles(open(start)), initial);
for (const [url, type, title] of first.rows.slice(1)) {
    assert.equal(type, 'directory');
    const detail = open(url);
    assert.equal(detail.metadata.title, title);
    assert.equal(detail.rows[0][0], start);
}
assert.throws(() => open('docslab:item:Unknown'), /No route/);
assert.equal(open(first.rows[0][0]).type, 'openerror');
console.log('Offline catalog: paging, dedup, reopen, details, error passed');
