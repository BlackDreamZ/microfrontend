/**
 * Имя контейнера Module Federation, под которым dashboard
 * регистрирует себя в глобальном объекте window.
 *
 * В remote'е это обычно:
 *   new ModuleFederationPlugin({
 *     name: "dashboard",
 *     ...
 *   })
 * поэтому здесь тоже "dashboard".
 */
export const DASHBOARD_SCOPE = "dashboard";

/**
 * Имя exposed-модуля внутри удалённого контейнера.
 * Должно совпадать с тем, что указано в webpack MF у dashboard.
 * Пример в dashboard:
 *   exposes: {
 *     "./DashboardApp": "./src/App.tsx"
 *   }
 */
export const DASHBOARD_EXPOSED = "./DashboardApp";

/**
 * Возвращает полный URL до remoteEntry.js для dashboard.
 *
 * Логика:
 * - в production мы ожидаем, что REMOTE_DASHBOARD_URL укажет базовый адрес,
 *   например: https://cdn.my-company.com/dashboard
 *   тогда мы просто добавим к нему /remoteEntry.js
 *
 * - в development (по умолчанию) — ходим на localhost:<PORT_DASHBOARD>/remoteEntry.js
 *   порт берём из process.env.PORT_DASHBOARD, а если нет — используем 5001.
 */
export function getDashboardRemoteEntryUrl(): string {
  const environment = (process.env.NODE_ENV || "development").toLowerCase();

  // прод / стейдж — берём базовый урл из .env
  if (environment === "production") {
    const base = (process.env.REMOTE_DASHBOARD_URL || "").trim().replace(/\/+$/, "");

    if (!base) {
      // тут можно или вернуть пустую строку, или бросить ошибку.
      // выберем ошибку — так её сразу увидит DashboardLoader.
      throw new Error(
        "REMOTE_DASHBOARD_URL не задан в окружении, невозможно загрузить dashboard в production.",
      );
    }

    return `${base}/remoteEntry.js`;
  }

  // дев-режим — идём на локальный порт
  const port = String(process.env.PORT_DASHBOARD || "5001").trim();
  return `http://localhost:${port}/remoteEntry.js`;
}
