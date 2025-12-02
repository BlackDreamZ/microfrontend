import { logger } from "@mf/shared";

/**
 * Описание минимального объекта ошибки, который мы ожидаем
 * от window.onerror / unhandledrejection.
 */
interface ModuleErrorLike {
  message?: string;
  name?: string;
}

/**
 * Проверяет, похоже ли, что это ошибка загрузки удалённого модуля / чанка.
 * Такие ошибки мы не считаем фатальными, потому что их обрабатывает UI.
 */
function isModuleLoadError(reason: unknown): boolean {
  if (!reason) return false;

  const typed = reason as ModuleErrorLike;
  const message = typed.message ?? "";
  const name = typed.name ?? "";

  return (
    message.includes("chunk") ||
    message.includes("Loading script failed") ||
    message.includes("remoteEntry") ||
    name === "ChunkLoadError"
  );
}

/**
 * Глобальная настройка перехвата ошибок в dashboard.
 * Цель — не позволить “падать” всему приложению из-за того,
 * что один из микрофронтов недоступен.
 */
export function setupDashboardErrorHandling(): void {
  if (typeof window === "undefined") {
    // например, тестовая среда — просто ничего не делаем
    return;
  }

  let ignoredErrorsCount = 0;
  const MAX_IGNORED_ERRORS = 10;

  logger.info("Инициализация обработчика ошибок dashboard");

  // 1. Ошибки загрузки ресурсов (script/link) и чанков
  window.addEventListener(
    "error",
    (event: ErrorEvent) => {
      const target = event.target as HTMLElement | null;

      // ошибка загрузки ресурса <script> / <link>
      if (target && (target.tagName === "SCRIPT" || target.tagName === "LINK")) {
        if (ignoredErrorsCount < MAX_IGNORED_ERRORS) {
          logger.warn("Игнорируем ошибку загрузки ресурса", {
            тег: target.tagName,
          });
        }
        ignoredErrorsCount += 1;
        event.preventDefault();
        return;
      }

      // ошибка именно в загрузке федеративного модуля / чанка
      if (isModuleLoadError(event.error)) {
        if (ignoredErrorsCount < MAX_IGNORED_ERRORS) {
          logger.warn("Игнорируем ошибку загрузки удалённого модуля", {
            сообщение: event.error?.message,
          });
        }
        ignoredErrorsCount += 1;
        event.preventDefault();
      }
    },
    true, // ловим на фазе перехвата
  );

  // 2. Необработанные промисы из динамических импортов / MF
  window.addEventListener(
    "unhandledrejection",
    (event: PromiseRejectionEvent) => {
      if (isModuleLoadError(event.reason)) {
        if (ignoredErrorsCount < MAX_IGNORED_ERRORS) {
          const reasonObj = event.reason as ModuleErrorLike;
          logger.warn("Игнорируем отклонённый промис при загрузке модуля", {
            сообщение: reasonObj.message,
          });
        }
        ignoredErrorsCount += 1;
        event.preventDefault();
      }
    },
    true,
  );
}
