import { useEffect, useState } from "react";
import type { GlobalState, GlobalAction } from "../types/global-store";

/**
 * Имя глобальной переменной в window, под которой хост (shell)
 * размещает общий Redux-стор.
 *
 * Важно: shell и shared должны использовать одно и то же имя.
 */
const GLOBAL_STORE_KEY = "__GLOBAL_STORE__";

/**
 * Минимальный интерфейс глобального стора, который нас интересует.
 * Мы не требуем именно Redux Store — нам достаточно getState/dispatch/subscribe.
 */
interface GlobalStoreLike {
  getState: () => GlobalState;
  dispatch: (action: GlobalAction) => void;
  subscribe: (listener: () => void) => () => void;
}

/**
 * Возвращает глобальный стор из window, если он был проинициализирован хостом.
 * Если стор ещё не создан (например, remote подгрузился раньше shell’а),
 * вернёт null.
 */
export function getGlobalStore(): GlobalStoreLike | null {
  if (typeof window === "undefined") {
    return null;
  }

  const maybeStore = (window as unknown as Record<string, unknown>)[GLOBAL_STORE_KEY];
  if (!maybeStore) {
    return null;
  }

  return maybeStore as GlobalStoreLike;
}

/**
 * Хук для чтения данных из глобального стора, размещённого в window.
 *
 * Пример:
 *   const user = useGlobalSelector((state) => state.auth.user);
 *
 * Если стор ещё не инициализирован (remote загрузился раньше),
 * хук вернёт "пустое" состояние по умолчанию, чтобы не ронять компонент.
 */
export function useGlobalSelector<Selected>(
  selector: (state: GlobalState) => Selected,
): Selected {
  const store = getGlobalStore();

  // начальное значение: либо из стора, либо из "заглушки"
  const [selectedState, setSelectedState] = useState<Selected>(() => {
    if (!store) {
      // fallback-состояние, если shell ещё не успел положить стор в window
      const emptyState: GlobalState = {
        auth: { user: null, isAuthenticated: false, roles: [] },
        app: { theme: "light", language: "ru", isLoading: false, sidebarOpen: false },
        notifications: { messages: [] },
      };
      return selector(emptyState);
    }
    return selector(store.getState());
  });

  useEffect(() => {
    if (!store) {
      // если стора нет — подписываться не на что
      return;
    }

    const unsubscribe = store.subscribe(() => {
      const nextSelected = selector(store.getState());
      setSelectedState(nextSelected);
    });

    return () => {
      unsubscribe();
    };
  }, [store, selector]);

  return selectedState;
}

/**
 * Хук для отправки действий (dispatch) в глобальный стор.
 *
 * Пример:
 *   const dispatch = useGlobalDispatch();
 *   dispatch(globalActions.auth.logout());
 *
 * Если стор не найден, бросаем явную ошибку — это уже ошибка конфигурации приложения.
 */
export function useGlobalDispatch() {
  const store = getGlobalStore();
  if (!store) {
    throw new Error(
      "Глобальный стор не найден в window.__GLOBAL_STORE__. Убедитесь, что shell инициализировал стор до загрузки этого модуля.",
    );
  }
  return store.dispatch;
}
