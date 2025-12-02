import { configureStore } from "@reduxjs/toolkit";
import type { GlobalState } from "@mf/shared";
import { authReducer, appReducer, notificationsReducer } from "@mf/shared";
import { logger } from "@mf/shared";

const STORAGE_KEY = "mf-app-state";

/**
 * Пытаемся восстановить состояние из localStorage.
 * Храним не весь стор, а только то, что реально нужно при перезапуске:
 * - auth (если пользователь авторизован и данные валидные)
 * - app (theme / language / sidebar)
 */
const loadState = (): Partial<GlobalState> | undefined => {
  if (typeof window === "undefined" || typeof localStorage === "undefined") {
    return undefined;
  }

  try {
    const serializedState = localStorage.getItem(STORAGE_KEY);
    if (!serializedState) return undefined;

    const state = JSON.parse(serializedState);

    // минимальная валидация, чтобы не подцепить битые данные
    if (
      state.auth &&
      state.auth.user &&
      state.auth.isAuthenticated &&
      state.auth.user.id &&
      state.auth.user.email &&
      state.auth.user.name
    ) {
      return state;
    }

    return undefined;
  } catch (error) {
    logger.warn("Ошибка загрузки состояния из localStorage", error);
    return undefined;
  }
};

/**
 * Сохраняем в localStorage только то, что имеет смысл кэшировать
 * между перезагрузками.
 */
const saveState = (state: GlobalState) => {
  if (typeof window === "undefined" || typeof localStorage === "undefined") {
    return;
  }

  try {
    const stateToSave = {
      auth: {
        user: state.auth.user,
        isAuthenticated: state.auth.isAuthenticated,
        roles: state.auth.roles,
      },
      app: {
        theme: state.app.theme || "light",
        language: state.app.language || "ru",
        sidebarOpen: state.app.sidebarOpen || false,
      },
    };

    localStorage.setItem(STORAGE_KEY, JSON.stringify(stateToSave));
  } catch (error) {
    logger.warn("Ошибка сохранения состояния в localStorage", error);
  }
};

// пробуем поднять состояние из storage
const persistedState = loadState();

/**
 * Формируем общий стор shell.
 * ВАЖНО: здесь используются редьюсеры из @mf/shared — это и есть “общий контракт”
 * для всех микрофронтов.
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
    app: appReducer,
    notifications: notificationsReducer,
  },
  preloadedState: persistedState,
});

/**
 * Подписка на изменения стора для сохранения в localStorage.
 * Сохраняем только если пользователь авторизован; если нет — чистим.
 */
store.subscribe(() => {
  const state = store.getState() as GlobalState;

  if (state.auth.isAuthenticated && state.auth.user) {
    saveState(state);
  } else if (typeof window !== "undefined" && typeof localStorage !== "undefined") {
    localStorage.removeItem(STORAGE_KEY);
  }
});

//В твоём конкретном проекте это ещё полезно тем, что:
// shell может описать свои локальные хуки (useAppDispatch, useAppSelector) на основе этих типов;
// а микрофронты всё равно ходят через @mf/shared и глобальные хуки — им это не обязательно.
// Если ты не пишешь локальные хуки и в компонентах не используешь “свои” селекторы, а всё берёшь из shared — можно не экспортировать эти два типа. Они нужны больше для удобства и для автодополнения в TS, а не для работы приложения.
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

/**
 * Публикуем стор в глобальную область, чтобы удалённые микрофронты могли
 * получить к нему доступ через @mf/shared/hooks/useGlobalStore.
 */
if (typeof window !== "undefined") {
  (window as any).__GLOBAL_STORE__ = store;
}

logger.info("Глобальный стор инициализирован (поддержка нескольких ролей)");
