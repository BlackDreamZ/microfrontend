# Моно-репозиторий с микрофронтендами

Моно-репозиторий с микрофронтендами на **React 18**, **TypeScript**, **Redux Toolkit** и **Webpack 5 Module Federation**.

Проект собран так, чтобы:

- разрабатывать несколько фронтендов независимо;
- делиться кодом и типами через общий пакет `@mf/shared`;
- подгружать удалённые модули (`remoteEntry.js`) в рантайме;
- легко переключаться между локальными дев-серверами и CDN в продакшене.

## Состав

В репозитории есть следующие пакеты:

- `packages/shared/` — общий код, типы, утилиты, компоненты и общий runtime-загрузчик для Module Federation.
- `packages/shell/` — корневое приложение-хост (**host для dashboard**).
- `packages/dashboard/` — основной удалённый модуль (**host для analytics и reports**).
- `packages/analytics/` — микрофронт.
- `packages/reports/` — микрофронт.

В корне находятся:

- `package.json` — общие скрипты и настройка **npm workspaces**;
- `tsconfig.base.json` — базовая конфигурация TypeScript для всех пакетов;
- `.env` — порты и параметры загрузки remote-модулей;
- `lerna.json` — описывает пакеты (используется минимально).

## Требования

- **Node.js** `18+`
- **npm** `9+`
- ОС: **Linux / macOS / WSL** (в скриптах используется `rm -rf`)
- npm workspaces должны быть включены (это по умолчанию в npm 9+)

## Установка

```bash
npm install
```

`npm install` поставит зависимости для корня и всех пакетов внутри `packages/*`, потому что в проекте используются **workspaces**.

## Порты по умолчанию

Порты задаются в `.env`:

- shell: **5000**
- dashboard: **5001**
- analytics: **5002**
- reports: **5003**

Эти значения можно изменить, отредактировав `.env`.

## Переменные окружения

В `.env` используются следующие параметры:

- `PORT_SHELL`, `PORT_DASHBOARD`, `PORT_ANALYTICS`, `PORT_REPORTS` — порты локальных дев-серверов.
- `REMOTE_DASHBOARD_URL`, `REMOTE_ANALYTICS_URL`, `REMOTE_REPORTS_URL` — URL для загрузки удалённых модулей в продакшене (обычно CDN).
- `ALLOWED_REMOTE_HOSTS` — список хостов, с которых разрешено подгружать `remoteEntry.js` (безопасность для продакшена).
- `REMOTE_TIMEOUT_MS` — сколько ждать загрузку `remoteEntry.js` прежде чем считать её зависшей.
- `MAX_REMOTE_RETRIES` — сколько раз можно подряд попытаться загрузить один и тот же remote.

Если заданы `REMOTE_*`, то именно они имеют приоритет над локальными `http://localhost:PORT/...`. Это даёт возможность собирать и тестировать хост против удалённых (CDN) версий модулей.

## Запуск в режиме разработки

### 1. Быстрый старт

```bash
npm run start
# или
npm run start:minimal
```

Команда:

- запускает `@mf/shared` в режиме слежения за типами;
- поднимает `@mf/shell`;
- поднимает `@mf/dashboard`.

### 2. Запуск всех микрофронтов

```bash
npm run start:all
```

Будут запущены: shared (watch), shell, dashboard, analytics, reports.

### 3. Запуск одного приложения

```bash
npm run start:shell
npm run start:dashboard
npm run start:analytics
npm run start:reports
```

Каждая команда проксирует запуск в соответствующий workspace.

## Особенности пакета `@mf/shared`

В пакете находятся:

- общие типы;
- общие хуки;
- общие компоненты;
- общий runtime-загрузчик для Module Federation (`loadRemoteComponent`, `addCacheBust`).

Реализация живёт в `packages/shared/src/index.ts`, чтобы и shell, и dashboard подгружали удалённые модули одинаково.

### Алиас

В `tsconfig.base.json`:

```json
{
  "paths": {
    "@mf/shared/*": ["packages/shared/src/*"]
  }
}
```

Это позволяет писать:

```ts
import { loadRemoteComponent } from "@mf/shared";
```

### Watch для shared

```bash
npm run type-check:watch -w @mf/shared
```

Нужно, чтобы остальные пакеты сразу видели обновлённые типы.

## Сборка

```bash
npm run build:all
```

Соберутся по очереди: `@mf/shared`, `@mf/shell`, `@mf/dashboard`, `@mf/analytics`, `@mf/reports`.

## Загрузка удалённых модулей

```ts
import { loadRemoteComponent } from "@mf/shared";

const moduleExports = await loadRemoteComponent({
  scope: "dashboard",
  exposedModule: "./App",
  remoteEntryUrl: "http://localhost:5001/remoteEntry.js"
});
```

Функция проверяет URL, добавляет `<script>`, ждёт загрузку, делает cache-busting, инициализирует контейнер и возвращает нужный модуль.  
В продакшене берёт URL из `.env` (например, `REMOTE_DASHBOARD_URL=https://cdn.my-company.com/dashboard`).

## Проверки и CI

```bash
npm run type-check
npm run lint
npm run ci:test
npm run ci:build
```

## Очистка

```bash
npm run clean
npm run clean:all
```
