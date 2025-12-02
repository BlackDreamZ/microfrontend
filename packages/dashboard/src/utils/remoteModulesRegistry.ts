/**
 * Описание удалённого (федеративного) модуля, с которым работает dashboard.
 * Все поля нужны, чтобы:
 * - построить роут;
 * - дернуть remoteEntry.js;
 * - передать правильный scope/exposed в loadRemoteComponent из @mf/shared;
 * - показать статус модуля в Sidebar.
 */
export interface RemoteModuleDescriptor {
  /** Человекочитаемое имя модуля (для логов / UI) */
  moduleName: string;
  /** Какой путь внутри dashboard будет отдавать этот модуль */
  routePath: string;
  /** Имя контейнера в window, объявленное в Module Federation (name: "...") */
  scope: string;
  /** Имя экспортируемого модуля внутри контейнера (exposes: { "./AnalyticsApp": ... }) */
  exposedModule: string;
  /** Полный URL до remoteEntry.js */
  remoteEntryUrl: string;
}

/**
 * Формирует URL для remoteEntry.js с учётом режима:
 *
 * - в production берём базовый URL из переменной окружения (например, https://cdn.my-company.com/analytics)
 *   и добавляем к нему /remoteEntry.js;
 * - в development собираем http://localhost:<port>/remoteEntry.js
 *
 * Если в production переменная не задана — вернём пустую строку.
 * Это ок: в таком случае ModuleProbe/загрузчик просто отметят модуль как недоступный.
 */
function buildRemoteEntryUrl(
  productionBaseUrlEnv: string | undefined,
  developmentPortEnv: string | undefined,
): string {
  const isProduction =
          (process.env.NODE_ENV || "development").toLowerCase() === "production";

  if (isProduction) {
    const baseUrl = (productionBaseUrlEnv || "").trim().replace(/\/+$/, "");
    return baseUrl ? `${baseUrl}/remoteEntry.js` : "";
  }

  // dev-ветка: порт может прийти из .env, если нет — подставляем дефолт
  const port = (developmentPortEnv || "").trim() || "5000";
  return `http://localhost:${port}/remoteEntry.js`;
}

/**
 * Единый список всех “подключаемых” модулей.
 * Dashboard по нему:
 *  - рисует маршруты,
 *  - пингует remoteEntry,
 *  - рендерит FederatedModule.
 */
export const REMOTE_MODULES: RemoteModuleDescriptor[] = [
  {
    moduleName: "Analytics",
    routePath: "/analytics/*",
    scope: "analytics",
    exposedModule: "./AnalyticsApp",
    // в проде → process.env.REMOTE_ANALYTICS_URL
    // в деве  → http://localhost:5002/remoteEntry.js
    remoteEntryUrl:
      buildRemoteEntryUrl(
        process.env.REMOTE_ANALYTICS_URL,
        process.env.PORT_ANALYTICS,
      ) || "http://localhost:5002/remoteEntry.js",
  },
  {
    moduleName: "Reports",
    routePath: "/reports/*",
    scope: "reports",
    exposedModule: "./ReportsApp",
    remoteEntryUrl:
      buildRemoteEntryUrl(
        process.env.REMOTE_REPORTS_URL,
        process.env.PORT_REPORTS,
      ) || "http://localhost:5003/remoteEntry.js",
  },

  // пример для будущих модулей:
  // {
  //   moduleName: "Billing",
  //   routePath: "/billing/*",
  //   scope: "billing",
  //   exposedModule: "./BillingApp",
  //   remoteEntryUrl:
  //     buildRemoteEntryUrl(
  //       process.env.REMOTE_BILLING_URL,
  //       process.env.PORT_BILLING
  //     ) || "http://localhost:5004/remoteEntry.js",
  // },
];
