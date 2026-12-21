# Скин с одним экраном

Это отдельный домашний экран, не плагин и не полная замена flat. В нём одно действие, без навигации по каталогу и управления плеером. Сохраните три файла с такой структурой:

- [universe.view](universe.view) — точка входа. `container_z` накладывает домашний экран на фон.
- [theme.view](theme.view) задаёт макрос `Backdrop()`. Точка входа импортирует определение и вызывает макрос один раз.
- [pages/home.view](pages/home.view) подключается внутри контейнера. Событие `activate` переключает локальное свойство, а `select` выбирает вторую надпись.

## Отдельная проверка

После [настройки](../../../../guides/devkit.md) начните в корне справочника. Используйте новую сессию на отдельном экране. Выполняйте по одной команде и дайте экрану обновиться перед каждым снимком.

```sh
cd docs/ui/theming/examples/minimal-skin
mdev check views --core "$CORE" --skin "$PWD" universe.view theme.view pages/home.view
mdev run --name mini --core "$CORE" --binary "${PLAYER:?}" --display "${TEST_DISPLAY:?}" --skin "$PWD"
mdev shot --name mini --out home.png
mdev key --name mini Activate
mdev shot --name mini --out forest.png
mdev stop --name mini
```

Сравните снимки. На открытой сборке C в Xvfb заголовок **My shelf** остался на месте на тёмно-синем фоне, а **Press OK for details** сменилось на **Forest**. Для [предпросмотра видов плагина](../../../examples/README.md) используйте обычный скин. Заменять файлы плеера не нужно.
