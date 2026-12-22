# Подготовьте тестовый плеер

Выберите агента, который умеет менять файлы и выполнять команды в новой папке. Не давайте ему свой профиль плеера. Попросите остановиться при первой ошибке. Установку системных пакетов подтверждайте сами, прочитав список.

## Linux или терминал Linux в WSL

Попросите агента проверить инструменты:

- Для плеера: Git, компилятор C, Make, Python 3, [пакеты для Ubuntu](https://github.com/Buksa/movian/blob/08cbfc5fd/README.markdown#linux-debug-build), `libgmp-dev`, `libgnutls28-dev` и `xvfb`.
- Для настройки SDK, офлайн-тестов и упаковки: `jq`, Node.js (`nodejs` версии 22 или новее), `zip` и `unzip`.

Создайте пустую папку `movian-work`. Попросите агента выполнять **каждую команду** из этой папки, даже если он открывает новый терминал. В третьем репозитории лежат упражнения.

```sh
git clone --branch movian6 https://github.com/Buksa/movian.git
git clone https://github.com/Buksa/movian-plugin-sdk.git
git clone https://github.com/Buksa/movian-docs.git
(cd movian && ./support/configure-linux-debug.sh && make BUILD=debug -j"$(nproc)" && make BUILD=debug movian-analyze)
```

Вместе с плеером собирается FFmpeg, это может занять 15 минут и больше. Попросите агента запустить сборку в фоне и дождаться конца: долгая тишина — не ошибка.

В `movian/build.debug` должны появиться анализатор `movian-analyze` и `movian`. Это открытый учебный плеер на C, **не установщик M7**. Не запускайте плеер вручную.

Дальше [настройте DevKit](../guides/devkit.md). Пока нет плеера? Начните с [офлайн-тестов](../tests/README.md).
