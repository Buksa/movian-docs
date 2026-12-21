var page = require('movian/page');
var service = require('movian/service');

var home = Plugin.id + ':start';
var child = Plugin.id + ':details';

service.create('Docs Offline Catalog', home, 'video', true);

new page.Route(home + '$', function (p) {
    p.type = 'directory';
    p.metadata.title = 'Docs Offline Catalog';
    p.appendItem(child, 'directory', { title: 'Open details' });
    p.loading = false;
});

new page.Route(child + '$', function (p) {
    p.type = 'directory';
    p.metadata.title = 'Docs Catalog Details';
    p.appendItem(home, 'directory', { title: 'Back to catalog' });
    p.loading = false;
});
