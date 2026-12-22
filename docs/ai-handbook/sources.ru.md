# Источники и версии

Цель — M7. Основа справочника — **открытая ветка C movian6**, а не утверждение о совпадении бинарных сборок. Сначала смотрите реализацию, затем инструкции SDK и примеры открытых плагинов. Тест Node проверяет логику, анализатор C — синтаксис, именованная сессия — конкретную сборку. Не переносите результат запуска на другую платформу.

- [C: plugin loader](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/plugins.c#L632-L775), [JavaScript wrappers](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/res/ecmascript/modules/movian/page.js), [GLW](https://github.com/Buksa/movian/blob/08cbfc5fd9c9b8c0b7ac013c4dbc014df8b93f50/src/ui/glw/glw_view_attrib.c#L1372).
- [SDK](https://github.com/Buksa/movian-plugin-sdk/tree/24352f4/plugins/movian/skills), [DevKit pin](https://github.com/Buksa/movian-plugin-sdk/blob/24352f4/lib/devkit.pin#L6-L7), [DevKit open](https://github.com/Buksa/movian-devkit/blob/1b3e277/cmd/mdev/runtime_attach.go#L159-L207).
- [PCRadio: service](https://github.com/Buksa/movian-plugin-pcradio/blob/bc834f2/index.js#L10), [RuTracker: route](https://github.com/Buksa/movian-rutracker/blob/72bdaab/src/ui/routes.js#L212), [AniLibria: service](https://github.com/Buksa/movian-plugin-anilibria.tv/blob/95b284c97dda8ab43c85e298a1e48a19d5b0cd00/anilibria.js#L34).
