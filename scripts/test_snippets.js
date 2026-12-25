'use strict';
// Every JavaScript block in docs/ must parse as ES5, the dialect both players run.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const acorn = require('acorn');

const MARK = /^ *<!-- not-es5: .+ -->$/; // the line above a block that shows failing syntax on purpose

function check(text) {
    const lines = text.split('\n');
    const bad = [];
    let count = 0;
    for (let i = 0; i < lines.length; i++) {
        const open = lines[i].match(/^ *(`{3,}|~{3,}) *(.*)$/);
        if (!open) continue;
        const start = i;
        const closes = line => line.trim().startsWith(open[1]) && !line.trim().replaceAll(open[1][0], '');
        while (++i < lines.length && !closes(lines[i]));
        if (!/^(js|javascript)\b/i.test(open[2])) continue;
        count++;
        let error = null;
        try {
            const tree = acorn.parse(lines.slice(start + 1, i).join('\n'),
                { ecmaVersion: 5, allowReturnOutsideFunction: true });
            // `caption: "x";` and `{ url: "x" }` parse as labels, but they are view code or a bare object.
            const label = /"type":"LabeledStatement","start":\d+,"end":\d+,"body":{"type":"(?!For|While|DoWhile)/;
            if (label.test(JSON.stringify(tree))) error = 'a label: view code or a bare object?';
        } catch (e) {
            error = `line ${start + 1 + e.loc.line}: ${e.message}`;
        }
        const marked = start > 0 && MARK.test(lines[start - 1]);
        if (marked && !error) error = 'marked not-es5, but it parses';
        else if (marked) error = null;
        if (error) bad.push([start + 1, error]);
    }
    return { count, bad };
}

const block = (code, before = '') => check(`${before}\n\`\`\`javascript\n${code}\n\`\`\`\n`).bad.length;
assert.equal(block('var a = 1; return a;'), 0);
assert.equal(block('outer: for (;;) { break outer; }'), 0);
for (const code of ['const a = 1;', 'f(a => a);', '{ url: "x", b: 1 }', 'caption: "x";']) {
    assert.equal(block(code), 1, code);
    assert.equal(block(code, '<!-- not-es5: reason -->'), 0, code);
}
assert.equal(block('var a;', '<!-- not-es5: reason -->'), 1);

let total = 0;
const failures = [];
for (const file of fs.readdirSync('docs', { recursive: true }).filter(name => name.endsWith('.md')).sort()) {
    const { count, bad } = check(fs.readFileSync(`docs/${file}`, 'utf8'));
    total += count;
    for (const [line, error] of bad) failures.push(`docs/${file}:${line}: ${error}`);
}
assert(total > 0, 'no JavaScript blocks found');
if (failures.length) {
    console.error(`${failures.length} of ${total} JavaScript blocks are not ES5:\n${failures.join('\n')}`);
    process.exit(1);
}
console.log(`${total} JavaScript blocks parse as ES5`);
