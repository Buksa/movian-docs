---
lang: ru
---

# Руководство разработчика по внедрению режима "Гармошка"

Примеры кода ниже — фрагменты для маршрута плагина, если не сказано иное.

## 1. Быстрый старт

**Что такое "Гармошка":** "Гармошка" (accordion) - это UI паттерн, который позволяет скрывать/показывать контент по клику на заголовок. В Movian это реализуется через динамическое добавление/удаление элементов с использованием `moveBefore()` для правильного позиционирования.

**Минимальный пример:**
```javascript
function appendExpandableSection(page, title, data, itemFormatter) {
    var expanded = false;
    var children = [];

    var header = page.appendAction(title + ' (развернуть)', function () {
        expanded = !expanded;

        if (expanded) {
            // Позиция: перед пунктом, который идёт сразу за заголовком
            var all = page.getItems();
            var pos = all.indexOf(header);
            var next = (pos !== -1 && pos + 1 < all.length) ? all[pos + 1] : null;

            data.forEach(function (d) {
                var info = itemFormatter(d);
                var it = page.appendItem(info.url, info.type || 'video', {
                    title: info.title,
                    icon: info.icon
                });
                if (next) it.moveBefore(next);
                children.push(it);
            });

            header.root.metadata.title = title + ' (свернуть)';
            header.root.subtype = 'play_arrow';
        } else {
            children.forEach(function (it) { it.destroy(); });
            children = [];
            header.root.metadata.title = title + ' (развернуть)';
            header.root.subtype = 'list';
        }
    }, 'list');

    // appendAction() не добавляет пункт в page.items — без этой строки getItems() его не увидит
    page.items.push(header);
}
```

---

## 2. Два типа гармошек

### 2.1 Простая гармошка (appendExpandableSection)
**Использование:** Независимые секции (актеры, режиссеры, поиск)

**Преимущества:**

- Простая реализация
- Независимое переключение
- Минимальное состояние

### 2.2 Сложная гармошка (toggleSeason)
**Использование:** Сезоны сериалов (только один раскрыт)

**Преимущества:**

- Эксклюзивное раскрытие
- Глобальное управление
- Оптимизированная память

---

## 3. Простая гармошка - Полная реализация

### 3.1 Базовая структура
```javascript
var ui = require('./utils/ui-helpers'); // файл из раздела 5.1

function appendExpandableSection(page, title, data, itemFormatter) {
    var expanded = false;
    var children = [];
    var header;
    
    // Создаем заголовок
    header = ui.appendAction(page, title + ' (развернуть)', function () {
        toggleSection();
    }, 'list');
    
    function toggleSection() {
        expanded = !expanded;
        
        if (expanded) {
            expandSection();
        } else {
            collapseSection();
        }
    }
    
    function expandSection() {
        // Находим позицию для вставки
        var allItems = page.getItems();
        var pos = allItems.indexOf(header);
        var nextItem = (pos !== -1 && pos + 1 < allItems.length) ? allItems[pos + 1] : null;
        
        // Добавляем элементы
        data.forEach(function (d) {
            var info = itemFormatter(d);
            var it = page.appendItem(info.url, info.type || 'video', {
                title: info.title,
                icon: info.icon,
                description: info.description
            });
            
            // Вставляем после заголовка
            if (nextItem) {
                it.moveBefore(nextItem);
            }
            children.push(it);
        });
        
        // Обновляем заголовок
        header.root.metadata.title = title + ' (свернуть)';
        header.root.subtype = 'play_arrow';
    }
    
    function collapseSection() {
        // Безопасно удаляем элементы
        children.forEach(function (it) { it.destroy(); });
        children = [];
        
        // Обновляем заголовок
        header.root.metadata.title = title + ' (развернуть)';
        header.root.subtype = 'list';
    }
}
```

### 3.2 Пример использования
```javascript
// Добавление секции актеров
appendExpandableSection(page, 'Актеры', actors, function (actor) {
    return {
        title: actor.name,
        icon: actor.photo,
        url: 'actor:' + actor.id,
        type: 'directory'
    };
});

// Добавление секции поиска
appendExpandableSection(page, 'Поиск', searchOptions, function (option) {
    return {
        title: option.title,
        icon: Plugin.path + 'search.png',
        url: option.url,
        type: 'directory'
    };
});
```

---

## 4. Сложная гармошка - Полная реализация

### 4.1 Структура состояния
```javascript
function initAccordionState(page, data) {
    page._accordionState = {
        headerItems: [],      // Заголовки секций
        contentItems: [],     // Контент секций
        expandedIndex: -1,    // Текущий раскрытый индекс
        currentData: data     // Данные для рендеринга
    };
}
```

### 4.2 Инициализация гармошки
```javascript
var ui = require('./utils/ui-helpers'); // файл из раздела 5.1

function renderAccordion(page, data) {
    var state = page._accordionState;
    state.headerItems = [];
    state.contentItems = [];
    state.expandedIndex = -1;
    state.currentData = data;
    
    // Создаем заголовки
    data.sections.forEach(function (section, idx) {
        var item = ui.appendAction(page, section.title + ' (развернуть)', function () {
            toggleSection(page, idx);
        }, 'list');
        
        state.headerItems.push(item);
    });
    
    // Авто-раскрытие первой секции
    if (state.headerItems.length > 0) {
        toggleSection(page, 0);
    }
}
```

### 4.3 Переключение секций
```javascript
function toggleSection(page, index) {
    var state = page._accordionState;
    if (!state) return;
    
    // Если клик на раскрытую секцию - свернуть
    if (state.expandedIndex === index) {
        collapseSection(page);
        state.expandedIndex = -1;
        updateHeaders(page);
        return;
    }
    
    // Свернуть текущую и раскрыть новую
    collapseSection(page);
    expandSection(page, index);
    state.expandedIndex = index;
    updateHeaders(page);
}

function expandSection(page, index) {
    var state = page._accordionState;
    var section = state.currentData.sections[index];
    
    // Находим точку вставки
    var targetHeader = state.headerItems[index];
    var allItems = page.getItems();
    var pos = allItems.indexOf(targetHeader);
    var nextItem = (pos !== -1 && pos + 1 < allItems.length) ? allItems[pos + 1] : null;
    
    // Добавляем контент секции
    section.items.forEach(function (itemData) {
        var item = page.appendItem(itemData.url, itemData.type || 'video', {
            title: itemData.title,
            icon: itemData.icon,
            description: itemData.description
        });
        
        if (nextItem) {
            item.moveBefore(nextItem);
        }
        state.contentItems.push(item);
    });
}

function collapseSection(page) {
    var state = page._accordionState;
    
    // Безопасно удаляем все элементы контента
    state.contentItems.forEach(function (it) { it.destroy(); });
    state.contentItems = [];
}

function updateHeaders(page) {
    var state = page._accordionState;
    
    state.headerItems.forEach(function (header, i) {
        var section = state.currentData.sections[i];
        
        if (i === state.expandedIndex) {
            // Раскрытая секция
            header.root.metadata.title = section.title + ' (свернуть)';
            header.root.subtype = 'play_arrow';
        } else {
            // Свернутая секция
            header.root.metadata.title = section.title + ' (развернуть)';
            header.root.subtype = 'list';
        }
    });
}
```

---

## 5. Вспомогательные функции

### 5.1 Безопасное создание действий
```javascript
// utils/ui-helpers.js
exports.appendAction = function (page, title, func, subtype) {
    var item = page.appendAction(title, func, subtype);
    if (page.items && page.items.indexOf(item) === -1) {
        page.items.push(item);
    }
    return item;
};
```

`page.appendAction()` сам не добавляет пункт в `page.items`, поэтому без этой функции `page.getItems()` не найдёт заголовок.

### 5.2 Удаление элементов
```javascript
function destroyItems(items) {
    items.forEach(function (it) { it.destroy(); });
}
```

### 5.3 Поиск позиции вставки
```javascript
function findInsertPosition(page, targetItem) {
    var allItems = page.getItems();
    var pos = allItems.indexOf(targetItem);
    return (pos !== -1 && pos + 1 < allItems.length) ? allItems[pos + 1] : null;
}
```

---

## 6. DO/DON'T

### ✅ DO - Правила

**1. Используйте moveBefore для позиционирования**
```javascript
// ✅ ПРАВИЛЬНО
var nextItem = findInsertPosition(page, header);
if (nextItem) {
    newItem.moveBefore(nextItem);
}
```

**2. Удаляйте элементы и очищайте массив**
```javascript
children.forEach(function (it) { it.destroy(); });
children = [];
```

**3. Обновляйте визуальное состояние**
```javascript
// ✅ ПРАВИЛЬНО
header.root.metadata.title = title + ' (свернуть)';
header.root.subtype = 'play_arrow';
```

### ❌ DON'T - Антипаттерны

**1. НЕ используйте page.appendItem без позиционирования**
```javascript
// ❌ НЕПРАВИЛЬНО
data.forEach(function (d) {
    page.appendItem(d.url, d.type, d.meta);  // Добавится в конец
});
```

**2. НЕ обновляйте заголовок без удаления пунктов**

`destroy()` исключений не бросает (повторный вызов тоже), поэтому `try/catch` вокруг него не обязателен.

**3. НЕ храните ссылки на уничтоженные элементы**
```javascript
// ❌ НЕПРАВИЛЬНО: пункты уничтожены, но массив не очищен и растёт при каждом раскрытии
children.forEach(function (it) { it.destroy(); });

// ✅ ПРАВИЛЬНО
children.forEach(function (it) { it.destroy(); });
children = [];
```

---

## 7. Оптимизации

### 7.1 Управление памятью
```javascript
// Очистка перед новым рендерингом
function cleanupAccordion(page) {
    var state = page._accordionState;
    if (state) {
        destroyItems(state.contentItems);
        destroyItems(state.headerItems);
        state.headerItems = [];
        state.contentItems = [];
        state.expandedIndex = -1;
    }
}
```

### 7.2 Ленивая загрузка контента
```javascript
function expandSection(page, index) {
    var state = page._accordionState;
    var section = state.currentData.sections[index];

    // Загружаем данные только при первом раскрытии
    if (!section.items) {
        section.items = loadSectionData(section.id); // ваша функция: массив {url, title, icon, type}
    }

    var all = page.getItems();
    var pos = all.indexOf(state.headerItems[index]);
    var next = (pos !== -1 && pos + 1 < all.length) ? all[pos + 1] : null;

    section.items.forEach(function (d) {
        var item = page.appendItem(d.url, d.type || 'video', { title: d.title, icon: d.icon });
        if (next) item.moveBefore(next);
        state.contentItems.push(item);
    });
}
```

### 7.3 Кэширование состояния
```javascript
function saveAccordionState(page) {
    var state = page._accordionState;
    if (state) {
        page._savedState = {
            expandedIndex: state.expandedIndex,
            timestamp: Date.now()
        };
    }
}

function restoreAccordionState(page) {
    var saved = page._savedState;
    if (saved && saved.expandedIndex !== -1 &&
        saved.expandedIndex !== page._accordionState.expandedIndex &&
        (Date.now() - saved.timestamp < 300000)) { // 5 минут
        toggleSection(page, saved.expandedIndex);
    }
}
```

Состояние живёт только пока существует объект `page` (например, при перерисовке той же страницы). Для сохранения между открытиями используйте постоянное хранилище, например `var store = require('movian/store').create('accordion');`.

---

## 8. Полные примеры

### 8.1 Простая гармошка для меню
```javascript
function createAccordionMenu(page, menuItems) {
    menuItems.forEach(function (section) {
        appendExpandableSection(page, section.title, section.items, function (item) {
            return {
                title: item.title,
                icon: item.icon,
                url: item.url,
                type: item.type || 'video',
                description: item.description
            };
        });
    });
}

// Использование
createAccordionMenu(page, [
    {
        title: 'Фильмы',
        items: [
            { title: 'Новинки', url: 'movies:new', icon: Plugin.path + 'new.png' },
            { title: 'Популярные', url: 'movies:popular', icon: Plugin.path + 'popular.png' }
        ]
    },
    {
        title: 'Сериалы',
        items: [
            { title: 'Новинки', url: 'series:new', icon: Plugin.path + 'new.png' },
            { title: 'Популярные', url: 'series:popular', icon: Plugin.path + 'popular.png' }
        ]
    }
]);
```

### 8.2 Сложная гармошка для сезонов
```javascript
function createSeasonAccordion(page, seriesData) {
    initAccordionState(page, {
        sections: seriesData.seasons.map(function (season) {
            return {
                title: 'Сезон ' + season.number,
                id: season.id,
                items: season.episodes.map(function (episode) {
                    return {
                        title: 'Эпизод ' + episode.number + ': ' + episode.title,
                        url: 'play:' + seriesData.id + ':' + season.number + ':' + episode.number,
                        icon: episode.still,
                        type: 'video',
                        description: episode.overview
                    };
                })
            };
        })
    });
    
    renderAccordion(page, page._accordionState.currentData);
}

// Использование
createSeasonAccordion(page, {
    id: 'show1',
    seasons: [
        {
            id: 'season1',
            number: 1,
            episodes: [
                { number: 1, title: 'Пилот', still: 'ep1.jpg', overview: '...' },
                { number: 2, title: 'Второй эпизод', still: 'ep2.jpg', overview: '...' }
            ]
        }
    ]
});
```

---

## 9. Отладка и troubleshooting

### 9.1 Распространенные проблемы

**Проблема:** Элементы добавляются не в том месте
**Решение:** Проверьте логику `moveBefore()` и позицию `nextItem`

**Проблема:** После сворачивания пункты остаются на странице
**Решение:** Проверьте, что каждый `appendItem()` сохраняет результат в массив, из которого потом вызывается `destroy()`

**Проблема:** Память не освобождается
**Решение:** Очищайте массивы после уничтожения элементов

### 9.2 Отладочные функции
```javascript
function debugAccordionState(page) {
    var state = page._accordionState;
    if (state) {
        console.log('Headers:', state.headerItems.length);
        console.log('Content items:', state.contentItems.length);
        console.log('Expanded index:', state.expandedIndex);
    }
}

function validateAccordion(page) {
    var state = page._accordionState;
    if (!state) return false;

    // destroy() убирает пункт из page.items, поэтому живой пункт виден в getItems()
    var live = page.getItems();
    function alive(it) { return live.indexOf(it) !== -1; }

    return state.headerItems.every(alive) && state.contentItems.every(alive);
}
```

---
## Ключевые моменты

- **Позиционирование:** После заголовка вставляйте пункты с помощью `moveBefore()`
- **Удаление:** Уничтожайте пункты при сворачивании и очищайте их массив
- **Состояние:** Для сложных гармошек храните текущий индекс в объекте `page`
- **Визуальная обратная связь:** Обновляйте заголовки и иконки при переключении
- **Память:** Очищайте ссылки на уничтоженные элементы

Заголовки-действия отображаются шаблоном списка `glwskins/flat/items/list/action.view`; для сетки в Flat Skin нет шаблона для действий.
