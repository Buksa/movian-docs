var pages = require('movian/page');
var service = require('movian/service');
var settings = require('movian/settings');
var id = JSON.parse(Plugin.manifest).id;
var prefix = id + ':';
var showBonus = false;
var group = new settings.globalSettings(
    id, 'Offline Settings Lab', '', 'Toggle an extra catalog row'
);

group.createBool('showBonus', 'Show bonus item', false, function (enabled) {
    showBonus = !!enabled;
}, true);

service.create('Offline Settings Lab', prefix + 'start', 'other', true);

new pages.Route(prefix + 'start$', function (page) {
    page.type = 'directory';
    page.metadata.title = 'Offline Settings Lab';
    page.appendItem(prefix + 'details:standard', 'directory', { title: 'Standard' });
    if (showBonus) {
        page.appendItem(prefix + 'details:bonus', 'directory', { title: 'Bonus' });
    }
    page.loading = false;
});

new pages.Route(prefix + 'details:(standard|bonus)$', function (page, slug) {
    page.type = 'directory';
    page.metadata.title = slug === 'bonus' ? 'Bonus details' : 'Standard details';
    page.appendItem(prefix + 'start', 'directory', { title: 'Back to settings catalog' });
    page.loading = false;
});
