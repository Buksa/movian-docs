'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const test = require('node:test');
const { load, screen } = require('./plugin_host');
const templates = 'ai-handbook/examples/';
const generatorApi = require(path.resolve(__dirname, '..', 'tools', 'generate-skin-template.js'));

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
function filesUnder(root) {
    const files = [];
    function walk(directory) {
        for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
            const item = path.join(directory, entry.name);
            if (entry.isDirectory()) walk(item);
            else if (entry.isFile()) files.push(path.relative(root, item));
        }
    }
    walk(root);
    return files.sort();
}

function viewReferences(root) {
    const references = [];
    for (const relative of filesUnder(root).filter(file => file.endsWith('.view'))) {
        const source = fs.readFileSync(path.join(root, relative), 'utf8');
        const pattern = /#import\s+["']([^"']+)["']|["'](skin:\/\/[^"']+)["']|(?:source|alt)\s*:\s*["']([^"']+)["']/g;
        for (const match of source.matchAll(pattern)) {
            const value = match[1] || match[2] || match[3];
            if (/^[a-z][a-z0-9+.-]*:\/\//i.test(value) && !value.startsWith('skin://')) continue;
            references.push({ file: path.join(root, relative), value });
        }
    }
    return references;
}

function checkViewReferences(root) {
    for (const { file, value } of viewReferences(root)) {
        if (value.startsWith('skin://')) {
            const relative = value.slice('skin://'.length);
            const target = path.join(root, relative);
            if (relative.endsWith('/')) {
                assert.ok(fs.existsSync(target) && filesUnder(target).length > 0,
                    `${file}: empty reference directory ${value}`);
            } else {
                assert.ok(fs.existsSync(target), `${file}: missing reference ${value}`);
            }
        } else if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(value)) {
            const besideView = path.resolve(path.dirname(file), value);
            const fromSkinRoot = path.resolve(root, value);
            assert.ok(
                fs.existsSync(besideView) || fs.existsSync(fromSkinRoot),
                `${file}: missing relative reference ${value}`
            );
        }
    }
}

const requiredFlatFiles = [
    'theme.view',
    'screensaver.view',
    'styles/style_list.view',
    'menu/sidebar_include.view',
    'menu/sidebar_common.view',
    'playdecks/playdeck_include.view',
    'popups/common.view',
    'items/list/default.view',
    'icons/ic_home_48px.svg',
    'icons/ic_play_arrow_48px.svg',
    'icons/ic_settings_48px.svg',
    'icons/ic_extension_48px.svg',
    'icons/ic_info_48px.svg',
    'icons/ic_videocam_48px.svg',
    'icons/ic_my_library_books_48px.svg',
    'icons/ic_subtitles_48px.svg',
    'icons/ic_speaker_48px.svg',
    'icons/ic_menu_48px.svg',
    'icons/ic_audiotrack_48px.svg',
    'icons/dot.png',
    'icons/ic_skip_previous_48px.svg',
    'icons/ic_pause_48px.svg',
    'icons/ic_skip_next_48px.svg',
    'icons/ic_folder_48px.svg',
    'icons/ic_lock_48px.svg'
];

function makeFlatFixture(sourceRoot) {
    const flat = path.join(sourceRoot, 'glwskins', 'flat');
    fs.mkdirSync(flat, { recursive: true });
    fs.writeFileSync(path.join(flat, 'universe.view'), 'widget(loader, { source: "flat-only.view"; });\n');
    fs.writeFileSync(path.join(flat, 'flat-only.view'), '// copied from the flat fixture\n');
    for (const relative of requiredFlatFiles) {
        const target = path.join(flat, relative);
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, `// explicit Flat fixture: ${relative}\n`);
    }
    return flat;
}

test('skin generator copies both examples and preserves referenced files', () => {
    const repository = path.resolve(__dirname, '..');
    const generator = path.join(repository, 'tools', 'generate-skin-template.js');
    const examples = path.join(repository, 'docs', 'ui', 'theming', 'examples');
    const minimalExample = path.join(examples, 'minimal-skin');
    const advancedExample = path.join(examples, 'advanced-skin');
    const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'movian-skin-generator-'));

    try {
        const minimalOutput = path.join(temporary, 'minimal-output');
        execFileSync(process.execPath, [
            generator, 'minimal-copy', `--output=${minimalOutput}`
        ], { cwd: repository, stdio: 'pipe' });
        const minimal = path.join(minimalOutput, 'minimal-copy');
        assert.deepEqual(filesUnder(minimal), filesUnder(minimalExample));
        for (const relative of filesUnder(minimalExample)) {
            assert.deepEqual(
                fs.readFileSync(path.join(minimal, relative)),
                fs.readFileSync(path.join(minimalExample, relative))
            );
        }
        checkViewReferences(minimal);

        const sourceRoot = path.join(temporary, 'movian-source');
        const flat = makeFlatFixture(sourceRoot);
        const advancedOutput = path.join(temporary, 'advanced-output');
        execFileSync(process.execPath, [
            generator,
            'advanced-copy',
            '--type=advanced',
            `--output=${advancedOutput}`,
            `--movian-source=${sourceRoot}`
        ], { cwd: repository, stdio: 'pipe' });
        const advanced = path.join(advancedOutput, 'advanced-copy');
        assert.ok(fs.existsSync(path.join(advanced, 'flat-only.view')));
        assert.ok(fs.existsSync(path.join(advanced, 'advanced.view')));
        assert.deepEqual(filesUnder(advanced), [
            ...new Set([...filesUnder(flat), ...filesUnder(advancedExample)])
        ].sort());
        for (const relative of filesUnder(advancedExample)) {
            assert.deepEqual(
                fs.readFileSync(path.join(advanced, relative)),
                fs.readFileSync(path.join(advancedExample, relative))
            );
        }
        checkViewReferences(advanced);
    } finally {
        fs.rmSync(temporary, { recursive: true, force: true });
    }
});

test('generator rejects a destination nested inside its source', () => {
    const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'movian-skin-nested-'));
    const source = path.join(temporary, 'source');
    fs.mkdirSync(source);
    fs.writeFileSync(path.join(source, 'seed.txt'), 'seed');

    try {
        assert.throws(
            () => generatorApi.copyDirectory(source, path.join(source, 'nested-output')),
            /Output must not be inside source directory/
        );
        assert.deepEqual(filesUnder(source), ['seed.txt']);
    } finally {
        fs.rmSync(temporary, { recursive: true, force: true });
    }
});

test('reference check rejects a misspelled Flat import', () => {
    const repository = path.resolve(__dirname, '..');
    const examples = path.join(repository, 'docs', 'ui', 'theming', 'examples');
    const advancedExample = path.join(examples, 'advanced-skin');
    const temporary = fs.mkdtempSync(path.join(os.tmpdir(), 'movian-skin-refs-'));

    try {
        const brokenExample = path.join(temporary, 'broken-advanced');
        generatorApi.copyDirectory(advancedExample, brokenExample);
        const advancedView = path.join(brokenExample, 'advanced.view');
        const original = fs.readFileSync(advancedView, 'utf8');
        const broken = original.replace('skin://theme.view', 'skin://theem.view');
        assert.notEqual(broken, original);
        fs.writeFileSync(advancedView, broken);

        const sourceRoot = path.join(temporary, 'movian-source');
        const flat = makeFlatFixture(sourceRoot);
        const combined = path.join(temporary, 'combined');
        generatorApi.copyDirectory(flat, combined);
        generatorApi.copyDirectory(brokenExample, combined);
        assert.throws(
            () => checkViewReferences(combined),
            /missing reference skin:\/\/theem\.view/
        );
    } finally {
        fs.rmSync(temporary, { recursive: true, force: true });
    }
});
