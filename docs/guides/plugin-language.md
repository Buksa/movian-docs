# Show Your Plugin in the User's Language

Movian translates its own words. It does not translate a plugin: there is no translation call for plugin JavaScript, and `_("...")` in a `.view` file looks only in Movian's own dictionary. Keep a small table of your texts instead.

```javascript
var prop = require('movian/prop');

var TEXTS = {
  en: { start: 'Popular', search: 'Search' },
  ru: { start: 'Популярное', search: 'Поиск' },
  uk: { start: 'Популярне', search: 'Пошук' }
};

// Movian takes these codes from its file names, and three are not the usual ones.
var REAL_CODE = { sp: 'es', ua: 'uk', dk: 'da' };

function t(key) {
  var code = String(prop.global.i18n.iso639_1);
  var table = TEXTS[REAL_CODE[code] || code] || TEXTS.en;
  return table[key] || TEXTS.en[key];
}
```

Use it inside a route:

```javascript
new page.Route('myplugin:start', function(page) {
  page.type = 'directory';
  page.metadata.title = t('start');
  page.loading = false;
});
```

Three things to know:

- **Call `t()` inside a route, not at the top of the file.** Plugins load before Movian sets the language, so at load time the code is still empty. This also means a service name, which is set at load time, is best kept the same in every language.
- **The codes are not always standard.** Spanish is `sp`, Ukrainian is `ua` and Danish is `dk`. Convert them, as above, before you send a language to a website.
- **Always fall back to one full language**, here English.

For words inside your own `.view` file, pass them with the page and read them there:

```javascript
page.metadata.texts = { search: t('search') };
```

```view
widget(label, {
  caption: $self.model.metadata.texts.search;
});
```
