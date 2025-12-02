import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AppState } from "../types/global-store";
import { logger } from "../utils/logger";

/**
 * Начальное состояние UI-приложения.
 * Здесь лежат только глобальные, "оболочечные" параметры (тема, язык и т.п.),
 * которые могут понадобиться всем микрофронтам.
 */
const initialState: AppState = {
  theme: "light",
  language: "ru",
  isLoading: false,
  sidebarOpen: false,
};

/**
 * Слайс глобального состояния приложения.
 * Отвечает за "общее настроение" UI: тему, язык, спиннер загрузки и состояние сайдбара.
 */
export const appSlice = createSlice({
  name: "app",
  initialState,
  reducers: {
    /**
     * Устанавливает текущую тему оформления.
     */
    setTheme(state, action: PayloadAction<string>) {
      state.theme = action.payload;
      logger.info("Тема изменена", { theme: action.payload });
    },

    /**
     * Переключает видимость боковой панели (sidebar).
     */
    toggleSidebar(state) {
      state.sidebarOpen = !state.sidebarOpen;
      logger.info("Сайдбар переключён", { sidebarOpen: state.sidebarOpen });
    },

    /**
     * Устанавливает текущий язык интерфейса.
     * Конкретный список языков задаётся на уровне приложения.
     */
    setLanguage(state, action: PayloadAction<string>) {
      state.language = action.payload;
      logger.info("Язык изменён", { language: action.payload });
    },

    /**
     * Устанавливает глобальный флаг загрузки.
     * Можно использовать для показа верхнего спиннера/блёра на уровне shell.
     */
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
      logger.info("Флаг загрузки изменён", { isLoading: action.payload });
    },
  },
});

/**
 * Редьюсер, который нужно подключить в общий стор.
 */
export const appReducer = appSlice.reducer;

/**
 * Экшены для управления состоянием приложения.
 * Пример:
 *   dispatch(appActions.setTheme("dark"))
 *   dispatch(appActions.toggleSidebar())
 */
export const appActions = appSlice.actions;
