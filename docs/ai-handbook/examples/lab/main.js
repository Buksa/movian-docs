var pages = require('movian/page');
var service = require('movian/service');
var prefix = JSON.parse(Plugin.manifest).id + ':';
var batches = [['Alpha', 'Bravo'], ['Bravo', 'Charlie']];

service.create('Offline Catalog Lab', prefix + 'start', 'video', true);

new pages.Route(prefix + 'start$', function (page) {
    var cursor = 0;
    var seen = {};
    page.type = 'directory';
    page.loading = true;
    page.metadata.title = 'Offline Catalog Lab';
    page.appendItem(prefix + 'failure', 'directory', {title: 'Show sample error'});

    function appendBatch() {
        if (cursor === batches.length) return false;
        var batch = batches[cursor++];
        batch.forEach(function (title) {
            if (seen[title]) return;
            seen[title] = true;
            page.appendItem(prefix + 'item:' + title, 'directory', {title: title});
        });
        return cursor < batches.length;
    }

    if (appendBatch()) page.paginator = appendBatch;
    page.loading = false;
});

new pages.Route(prefix + 'item:(Alpha|Bravo|Charlie)$', function (page, title) {
    page.type = 'directory';
    page.metadata.title = title;
    page.appendItem(prefix + 'start', 'directory', {title: 'Return to catalog'});
    page.loading = false;
});

new pages.Route(prefix + 'failure$', function (page) {
    page.error('Synthetic provider failure (no network request was made)');
});
