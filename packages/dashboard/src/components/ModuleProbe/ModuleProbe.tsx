import React, { useEffect } from "react";
import { useModulesStatus } from "../../context/ModulesStatusContext";
import { logger } from "@mf/shared";

export interface ModuleProbeProps {
  /**
   * Человеко-читаемое имя модуля (для логов и для контекста).
   * Должно совпадать с тем, что мы используем в ModulesStatusContext.
   */
  moduleName: string;
  /**
   * Полный URL до remoteEntry.js, который нужно “прощупать”.
   */
  remoteEntryUrl: string;
  /**
   * Ключ сессии/пользователя — чтобы при смене пользователя
   * эффект пересоздавался и модуль проверялся снова.
   */
  sessionKey: string;
}

/**
 * Пытается один раз обратиться к remoteEntry.js и вернуть,
 * считаем ли мы модуль доступным.
 *
 * ВАЖНО: мы используем mode: "no-cors", потому что remoteEntry.js
 * часто отдаётся без CORS-заголовков. В таком режиме ответ будет
 * типа "opaque", и мы не сможем посмотреть status, но сам факт того,
 * что запрос не упал по сети/таймауту — уже достаточно, чтобы считать
 * модуль “живым”.
 *
 * @param remoteEntryUrl URL до remoteEntry.js
 * @param abortSignal сигнал для отмены запроса
 */
async function checkRemoteEntryReachable(
  remoteEntryUrl: string,
  abortSignal: AbortSignal,
): Promise<boolean> {
  if (!remoteEntryUrl) {
    return false;
  }

  try {
    await fetch(remoteEntryUrl, {
      method: "GET",
      mode: "no-cors",
      signal: abortSignal,
    });
    // если дошли сюда — запрос хотя бы ушёл и не бросил исключение
    return true;
  } catch (error) {
    // сюда попадаем при реальной сетевой ошибке / abort / DNS
    return false;
  }
}

/**
 * Лёгкий “пробник” удалённого модуля.
 * Делает один сетевой запрос к remoteEntry.js и выставляет статус
 * в ModulesStatusContext: "available" | "unavailable".
 *
 * Главная цель — чтобы Sidebar и DashboardHome могли заранее показать состояние
 * удалённых модулей, ещё до того как пользователь реально в них зайдёт.
 */
const ModuleProbe: React.FC<ModuleProbeProps> = ({
                                                   moduleName,
                                                   remoteEntryUrl,
                                                   sessionKey,
                                                 }) => {
  const { setStatus } = useModulesStatus();

  useEffect(() => {
    const abortController = new AbortController();
    let isMounted = true;

    // сразу помечаем модуль как "loading", чтобы в UI был виден процесс
    setStatus(moduleName, "loading");

    logger.info("Проверка доступности удалённого модуля", {
      модуль: moduleName,
      url: remoteEntryUrl,
    });

    (async () => {
      const isAvailable = await checkRemoteEntryReachable(
        remoteEntryUrl,
        abortController.signal,
      );

      if (!isMounted) {
        return;
      }

      setStatus(moduleName, isAvailable ? "available" : "unavailable");

      logger.info("Результат проверки удалённого модуля", {
        модуль: moduleName,
        доступен: isAvailable,
      });
    })();

    return () => {
      isMounted = false;
      abortController.abort();
      logger.info("Отмена/очистка проверки модуля", {
        модуль: moduleName,
      });
    };
  }, [moduleName, remoteEntryUrl, sessionKey, setStatus]);

  // компонент ничего не рисует — он только обновляет контекст
  return null;
};

export default ModuleProbe;
