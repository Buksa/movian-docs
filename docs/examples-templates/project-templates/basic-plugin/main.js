var page = require('movian/page');
var service = require('movian/service');
var prefix = JSON.parse(Plugin.manifest).id + ':';

service.create('My shelf', prefix + 'start', 'video', true);

new page.Route(prefix + 'start$', function (p) {
    p.type = 'directory';
    p.metadata.title = 'My shelf';
    p.appendItem(prefix + 'forest', 'directory', {title: 'Forest'});
    p.loading = false;
});

new page.Route(prefix + 'forest$', function (p) {
    p.type = 'directory';
    p.metadata.title = 'Forest';
    p.appendItem(prefix + 'start', 'directory', {title: 'Return to shelf'});
    p.loading = false;
});
