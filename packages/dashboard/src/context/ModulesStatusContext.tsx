import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
  ReactNode,
} from "react";

/**
 * Возможные статусы удалённого (федеративного) модуля.
 * - "loading"     — мы знаем о модуле и сейчас его грузим / пингуем
 * - "available"   — модуль успешно откликнулся или был загружен
 * - "unavailable" — модуль недоступен (ошибка загрузки, пустой URL и т.п.)
 */
export type ModuleAvailability = "loading" | "available" | "unavailable";

/**
 * Контракт контекста для работы со статусами модулей.
 * Делает две вещи:
 * 1. Хранит в памяти (внутри Dashboard) статусы всех известных модулей.
 * 2. Даёт удобные методы, чтобы:
 *    - получить текущий статус по имени
 *    - обновить статус
 *    - сбросить все статусы (например, при смене пользователя)
 */
interface ModulesStatusContextValue {
  /**
   * Возвращает текущий статус модуля по его имени.
   * @param moduleName Имя модуля (например, "Analytics", "Reports").
   */
  getStatus: (moduleName: string) => ModuleAvailability;

  /**
   * Устанавливает / обновляет статус модуля.
   * @param moduleName Имя модуля.
   * @param status Новый статус.
   */
  setStatus: (moduleName: string, status: ModuleAvailability) => void;

  /**
   * Полностью очищает таблицу статусов.
   * Полезно при смене пользователя или при повторной инициализации Dashboard.
   */
  resetAll: () => void;
}

/**
 * Базовое значение контекста — null, чтобы можно было отловить неправильное использование
 * (когда хук вызывают вне провайдера).
 */
const ModulesStatusContext = createContext<ModulesStatusContextValue | null>(
  null,
);

/**
 * Начальное состояние: ничего не знаем про модули.
 * По мере работы Dashboard мы будем дополнять этот объект.
 */
const INITIAL_STATUSES: Record<string, ModuleAvailability> = {};

/**
 * Провайдер, который хранит статусы всех удалённых модулей,
 * чтобы разные части Dashboard (Sidebar, список модулей, сам FederatedModule)
 * видели одно и то же состояние.
 */
export const ModulesStatusProvider: React.FC<{ children: ReactNode }> = ({
                                                                           children,
                                                                         }) => {
  const [statuses, setStatuses] = useState<Record<string, ModuleAvailability>>(
    INITIAL_STATUSES,
  );

  /**
   * Обновляем статус конкретного модуля.
   * Обновление иммутабельное, но с оптимизацией: если статус не изменился — возвращаем прошлое состояние.
   */
  const setStatus = useCallback(
    (moduleName: string, status: ModuleAvailability) => {
      setStatuses((previousStatuses) => {
        if (previousStatuses[moduleName] === status) {
          return previousStatuses;
        }
        return { ...previousStatuses, [moduleName]: status };
      });
    },
    [],
  );

  /**
   * Возвращает статус модуля.
   * Для встроенных частей Dashboard (сам Dashboard, Shell) всегда отдаём "available",
   * чтобы Sidebar не моргал "недоступно".
   */
  const getStatus = useCallback(
    (moduleName: string): ModuleAvailability => {
      if (moduleName === "Dashboard" || moduleName === "Shell") {
        return "available";
      }
      return statuses[moduleName] || "unavailable";
    },
    [statuses],
  );

  /**
   * Полный сброс — например, при смене пользователя в DashboardApp.
   */
  const resetAll = useCallback(() => {
    setStatuses(INITIAL_STATUSES);
  }, []);

  /**
   * Мемоизируем объект контекста, чтобы потребители не перерендеривались лишний раз.
   */
  const value = useMemo(
    () => ({
      getStatus,
      setStatus,
      resetAll,
    }),
    [getStatus, setStatus, resetAll],
  );

  return (
    <ModulesStatusContext.Provider value={value}>
      {children}
    </ModulesStatusContext.Provider>
  );
};

/**
 * Хук-обёртка, чтобы не доставать руками useContext каждый раз.
 * Бросает понятную ошибку, если используется вне <ModulesStatusProvider>.
 */
export function useModulesStatus(): ModulesStatusContextValue {
  const context = useContext(ModulesStatusContext);
  if (!context) {
    throw new Error(
      "useModulesStatus must be used within <ModulesStatusProvider>",
    );
  }
  return context;
}
