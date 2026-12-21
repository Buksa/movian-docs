# Подготовьте тестовый плеер

Выберите агента, который умеет менять файлы и выполнять команды в новой папке. Не давайте ему свой профиль плеера. Попросите выполнять по одной строке и остановиться при первой ошибке. Установку системных пакетов подтверждайте сами, прочитав список.

## Linux или терминал Linux в WSL

Попросите агента проверить Git, компилятор C, Make, Python 3, [пакеты для Ubuntu](https://github.com/Buksa/movian/blob/08cbfc5fd/README.markdown#linux-debug-build), `libgmp-dev`, `libgnutls28-dev` и `xvfb`. Начните в пустой папке. В третьем репозитории лежат упражнения.

```sh
mkdir movian-work && cd movian-work
git clone --branch movian6 https://github.com/Buksa/movian.git
git clone https://github.com/Buksa/movian-plugin-sdk.git
git clone https://github.com/Buksa/movian-docs.git
export CORE="$PWD/movian"
(cd "$CORE" && ./support/configure-linux-debug.sh && make BUILD=debug && make BUILD=debug movian-analyze)
```

В `movian/build.debug` должны появиться анализатор `movian-analyze` и `movian`. Это открытый учебный плеер на C, **не установщик M7**. Для итоговой проверки возьмите Linux-сборку M7 с её ресурсами и запишите полный путь к исполняемому файлу в `M7`. Не запускайте его вручную.

Не закрывайте терминал, чтобы сохранить `CORE`. Дальше [установите SDK и DevKit](../guides/devkit.md). Пока нет плеера? Начните с [офлайн-тестов](../tests/README.md).
