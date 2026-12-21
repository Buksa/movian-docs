> Historical project record. Use the [current handbook](docs/index.md) and [deployment guide](docs/meta/deployment-guide.md) for current instructions.

# GitHub Pages Setup Guide

## Автоматическая настройка GitHub Pages для Movian Documentation

Этот проект настроен для автоматической публикации документации на GitHub Pages с использованием GitHub Actions.

## Шаги настройки

### 1. Создание репозитория на GitHub

1. Создайте новый репозиторий на GitHub (например, `movian-docs`)
2. Загрузите код в репозиторий:

```bash
cd movian-docs
git remote add origin https://github.com/YOUR-USERNAME/movian-docs.git
git branch -M master
git push -u origin master
```

### 2. Настройка GitHub Pages

1. Перейдите в **Settings** вашего репозитория
2. В левом меню выберите **Pages**
3. В разделе **Source** выберите **GitHub Actions**
4. Сохраните настройки

### 3. Обновление URL в конфигурации

Обновите `site_url` в файле `mkdocs.yml`:

```yaml
site_url: https://YOUR-USERNAME.github.io/REPOSITORY-NAME/
```

### 4. Автоматическая сборка

После настройки каждый push в ветку `master` будет автоматически:

1. ✅ Собирать документацию с помощью MkDocs
2. ✅ Проверять корректность ссылок и структуры
3. ✅ Публиковать на GitHub Pages
4. ✅ Обновлять сайт в течение нескольких минут

## Структура проекта

```
movian-docs/
├── .github/workflows/
│   ├── deploy-docs.yml      # GitHub Actions для публикации
│   └── build-validation.yml # Валидация сборки
├── docs/                    # Исходные файлы документации
│   ├── plugins/
│   │   └── api/
│   │       ├── http-api.md
│   │       └── html-modules-comparison.md
│   ├── architecture/
│   ├── installation/
│   └── reference/
├── mkdocs.yml              # Конфигурация MkDocs
├── requirements.txt        # Python зависимости
└── README.md              # Описание проекта
```

## Локальная разработка

### Установка зависимостей

```bash
pip install -r requirements.txt
```

### Локальный сервер разработки

```bash
mkdocs serve
```

Документация будет доступна по адресу: http://127.0.0.1:8000

### Сборка статических файлов

```bash
mkdocs build
```

Результат сборки будет в папке `site/`

## Возможности документации

### ✅ Уже реализовано

- **Архитектурная документация**: Полный обзор системы Movian
- **Plugin API**: Comprehensive HTTP и networking документация
- **HTML парсинг**: Сравнение встроенных и расширенных модулей
- **XML обработка**: Документация movian/xml и movian/xmlrpc
- **Примеры кода**: Рабочие примеры плагинов
- **Навигация**: Удобная структура с поиском
- **Диаграммы**: Поддержка Mermaid диаграмм
- **Темы**: Светлая и темная темы

### 🔄 В разработке

- **GLW система**: Анализ UI rendering engine
- **View файлы**: Полная документация синтаксиса
- **Theming**: Создание пользовательских тем
- **Больше примеров**: Дополнительные plugin примеры

## Мониторинг сборки

### Проверка статуса

1. Перейдите на вкладку **Actions** в вашем репозитории
2. Найдите workflow **Deploy Documentation to GitHub Pages**
3. Проверьте статус последней сборки

### Логи сборки

Если сборка не удалась:

1. Откройте failed workflow
2. Проверьте логи в секции **Build** или **Deploy**
3. Исправьте ошибки и сделайте новый commit

## Обновление документации

### Добавление новых страниц

1. Создайте `.md` файл в папке `docs/`
2. Добавьте страницу в `nav` секцию `mkdocs.yml`
3. Сделайте commit и push

### Обновление существующих страниц

1. Отредактируйте соответствующий `.md` файл
2. Сделайте commit и push
3. Изменения автоматически появятся на сайте

## Полезные ссылки

- **MkDocs документация**: https://www.mkdocs.org/
- **Material theme**: https://squidfunk.github.io/mkdocs-material/
- **GitHub Pages**: https://docs.github.com/en/pages
- **GitHub Actions**: https://docs.github.com/en/actions

## Поддержка

При возникновении проблем:

1. Проверьте логи GitHub Actions
2. Убедитесь что все файлы корректно закоммичены
3. Проверьте синтаксис в `mkdocs.yml`
4. Убедитесь что все зависимости указаны в `requirements.txt`

## Текущий статус

- ✅ **Готово к публикации**: Базовая документация создана
- ✅ **GitHub Actions**: Настроена автоматическая сборка
- ✅ **Навигация**: Структура меню настроена
- ✅ **Контент**: HTTP API и архитектурная документация
- 🔄 **В процессе**: Дополнительные разделы и примеры

**Примерное время до полной готовности**: 2-3 недели для завершения всех разделов.