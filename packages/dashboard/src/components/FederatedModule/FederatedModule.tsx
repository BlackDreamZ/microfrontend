import React, {
  useEffect,
  useState,
  useCallback,
} from "react";
import { useModulesStatus } from "../../context/ModulesStatusContext";
import { loadRemoteComponent, addCacheBust } from "@mf/shared";
import { logger } from "@mf/shared";
import "./FederatedModule.css";

export interface FederatedModuleProps {
  /**
   * Человекочитаемое имя модуля (для UI и логов).
   */
  moduleName: string;
  /**
   * Имя scope контейнера Module Federation.
   */
  scope: string;
  /**
   * Имя exposed-модуля внутри контейнера.
   */
  exposedModule: string;
  /**
   * Базовый URL до remoteEntry.js без cache-bust.
   */
  remoteEntryUrl: string;
}

/**
 * Проверяет, что экспорт из удалённого модуля действительно можно отрендерить как React-компонент.
 * Возвращает сам компонент или null, если это не похоже на компонент.
 */
function extractReactComponent(
  moduleExports: { default?: React.ComponentType } | React.ComponentType,
): React.ComponentType | null {
  if (
    typeof moduleExports === "object" &&
    moduleExports !== null &&
    "default" in moduleExports &&
    typeof moduleExports.default === "function"
  ) {
    return moduleExports.default;
  }

  if (typeof moduleExports === "function") {
    return moduleExports;
  }

  return null;
}

const FederatedModule: React.FC<FederatedModuleProps> = ({
                                                           moduleName,
                                                           scope,
                                                           exposedModule,
                                                           remoteEntryUrl,
                                                         }) => {
  const { setStatus } = useModulesStatus();

  const [remoteComponent, setRemoteComponent] =
          useState<React.ComponentType | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRetrying, setIsRetrying] = useState<boolean>(false);

  /**
   * Основной сценарий: одна попытка, при неудаче — вторая с cache-bust.
   */
  const loadModule = useCallback(
    async (forceCacheBust: boolean = false): Promise<void> => {
      setRemoteComponent(null);
      setErrorMessage(null);
      setIsLoading(true);
      setStatus(moduleName, "loading");

      logger.info("Начало загрузки удалённого модуля", {
        moduleName,
        scope,
        remoteEntryUrl,
        forceCacheBust,
      });

      const urlForThisAttempt = forceCacheBust
                                ? addCacheBust(remoteEntryUrl)
                                : remoteEntryUrl;

      try {
        const moduleExports =
                await loadRemoteComponent<{ default?: React.ComponentType }>({
                  scope,
                  exposedModule,
                  remoteEntryUrl: urlForThisAttempt,
                });

        const componentFromRemote = extractReactComponent(moduleExports);

        if (componentFromRemote === null) {
          // это не ошибка сети, а ошибка содержимого — дальше отдадим в общий обработчик
          throw new Error(
            "Удалённый модуль не экспортирует корректный React-компонент",
          );
        }

        setRemoteComponent(() => componentFromRemote);
        setStatus(moduleName, "available");
        logger.info("Удалённый модуль успешно загружен", {
          moduleName,
        });
      } catch (initialError) {
        // если это была обычная (первая) попытка — пробуем автоматический retry с cache-bust
        if (!forceCacheBust) {
          logger.info(
            "Первая попытка загрузки не удалась, повторяем с cache-bust",
            { moduleName },
          );

          try {
            const bustedUrl = addCacheBust(remoteEntryUrl);
            const moduleExports =
                    await loadRemoteComponent<{ default?: React.ComponentType }>({
                      scope,
                      exposedModule,
                      remoteEntryUrl: bustedUrl,
                    });

            const componentFromRemote = extractReactComponent(moduleExports);

            if (componentFromRemote === null) {
              throw new Error(
                "Удалённый модуль не экспортирует корректный React-компонент",
              );
            }

            setRemoteComponent(() => componentFromRemote);
            setStatus(moduleName, "available");
            logger.info(
              "Удалённый модуль успешно загружен после повторной попытки",
              { moduleName },
            );
            return;
          } catch (retryError) {
            const friendlyMessage =
                    (retryError as Error)?.message ||
                    `Модуль «${moduleName}» недоступен. Проверьте доступность ${remoteEntryUrl}`;

            setErrorMessage(friendlyMessage);
            setStatus(moduleName, "unavailable");
            logger.error(
              "Ошибка загрузки модуля после повторной попытки",
              {
                moduleName,
                error: friendlyMessage,
              },
            );
          }
        } else {
          // это была явная попытка с cache-bust (по кнопке)
          const friendlyMessage =
                  (initialError as Error)?.message ||
                  `Модуль «${moduleName}» недоступен. Проверьте доступность ${remoteEntryUrl}`;
          setErrorMessage(friendlyMessage);
          setStatus(moduleName, "unavailable");
          logger.error("Ошибка загрузки модуля (ручная попытка)", {
            moduleName,
            error: friendlyMessage,
          });
        }
      } finally {
        setIsLoading(false);
        setIsRetrying(false);
      }
    },
    [moduleName, scope, exposedModule, remoteEntryUrl, setStatus],
  );

  /**
   * Первичная загрузка при монтировании.
   */
  useEffect(() => {
    let isMounted = true;

    (async () => {
      await loadModule(false);
      if (!isMounted) {
        return;
      }
    })();

    return () => {
      isMounted = false;
      logger.info("Федеративный модуль размонтирован", {
        moduleName,
      });
    };
  }, [loadModule, moduleName]);

  const handleRetry = (): void => {
    setIsRetrying(true);
    void loadModule(true);
  };

  // ------------ UI ------------

  if (isLoading) {
    return (
      <div className="federated-module-loading">
        <div className="loading-spinner small" />
        Загрузка модуля «{moduleName}»…
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="module-load-error">
        <div className="error-icon">🚫</div>
        <h3>{moduleName} недоступен</h3>
        <p>{errorMessage}</p>
        <button
          className="retry-button"
          onClick={handleRetry}
          disabled={isRetrying}
        >
          {isRetrying ? "Пробуем…" : "Повторить попытку"}
        </button>
      </div>
    );
  }

  if (remoteComponent) {
    const RemoteReactComponent = remoteComponent;
    return <RemoteReactComponent />;
  }

  return (
    <div className="federated-module-loading">
      <div className="loading-spinner small" />
      Компонент не загружен.
    </div>
  );
};

export default FederatedModule;
