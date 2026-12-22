# Первый вид GLW

Попробуйте [четыре готовых вида](examples/README.md) в стандартном скине или запустите [минимальный скин](theming/examples/minimal-skin/README.md) в отдельной тестовой сессии.

Вид описывает, что рисовать. [Тестовый JSON](../plugins/examples/lab/views/fixture.json) передаёт заголовок без сетевого запроса. Сохраните рядом [title.view](../plugins/examples/lab/views/title.view):

```text
widget(label, {
  caption: $self.model.metadata.title;
});
```

[Откройте предпросмотр](../guides/plugin-lab.md). Ожидается **Catalog Lab Preview**. Измените только заголовок в JSON и повторите. Это проверка привязки в предпросмотре, не реального маршрута. Внутри повторяющейся строки сначала выясните, на что там указывает `$self`. [Виджеты](view-files/elements-reference.md) · [Атрибуты](view-files/attributes-reference.md).
