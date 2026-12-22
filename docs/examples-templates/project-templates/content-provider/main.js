var page = require('movian/page');
var service = require('movian/service');
var http = require('movian/http');
var prefix = JSON.parse(Plugin.manifest).id + ':';

service.create('Tree catalog', prefix + 'start', 'video', true);

function appendTrees(p, query) {
    var term = query.toLowerCase();
    ['Oak', 'Pine'].forEach(function (name) {
        if (name.toLowerCase().indexOf(term) !== -1) {
            p.appendItem(prefix + name, 'directory', {title: name});
        }
    });
}

new page.Searcher('Tree catalog', '', appendTrees);

new page.Route(prefix + 'start$', function (p) {
    p.type = 'directory';
    p.metadata.title = 'Tree catalog';
    appendTrees(p, '');
    p.appendItem(prefix + 'remote', 'directory', {title: 'Fetch sample (online)'});
    p.loading = false;
});

function details(p, title) {
    p.type = 'directory';
    p.metadata.title = title;
    p.appendItem(prefix + 'start', 'directory', {title: 'Return to trees'});
    p.loading = false;
}

new page.Route(prefix + '(Oak|Pine)$', details);
new page.Route(prefix + 'remote$', function (p) {
    var record;
    try {
        var response = http.request('https://jsonplaceholder.typicode.com/posts/1', {noFail: true});
        if (response.statuscode !== 200) return p.error('Request failed');
        record = JSON.parse(response.toString());
    } catch (err) {
        return p.error('Cannot load sample');
    }
    if (!record || typeof record.title !== 'string' || !record.title.trim()) {
        return p.error('Missing title');
    }
    details(p, record.title);
});
