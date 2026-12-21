'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const { load, screen } = require('./plugin_host');
const templates = 'examples-templates/project-templates/';

test('basic: service, Forest and return', () => {
    const { open, start } = load(templates + 'basic-plugin');
    const home = open(start);
    assert.equal(home.type, 'directory');
    assert.equal(home.metadata.title, 'My shelf');
    assert.deepEqual(home.rows, [['docsbasic:forest', 'directory', 'Forest']]);
    const detail = open(home.rows[0][0]);
    assert.equal(detail.metadata.title, 'Forest');
    assert.deepEqual(detail.rows, [[start, 'directory', 'Return to shelf']]);
    assert.throws(() => open(start + 'extra'), /No route/);
});

test('provider: offline browsing and search, optional HTTP success and errors', () => {
    let reply;
    const calls = [];
    function request(url, options) {
        calls.push([url, options?.noFail]);
        if (!reply) throw new Error('offline');
        return reply;
    }
    const { open, search, start } = load(templates + 'content-provider', { 'movian/http': { request } });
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
