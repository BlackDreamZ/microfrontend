import { configureStore } from "@reduxjs/toolkit";
import { analyticsUiReducer } from "./slices/analyticsUiSlice";
import { analyticsDataReducer } from "./slices/analyticsDataSlice";

/**
 * Локальный Redux-стор именно для микрофронта "analytics".
 * Он НЕ связан с глобальным стором shell и не публикуется в window.
 * Это важно: аналитика может жить отдельно и не тянуть весь глобальный стейт.
 */
export const analyticsStore = configureStore({
  reducer: {
    /**
     * Состояние интерфейса аналитики:
     * - выбранные фильтры
     * - раскрытые панели
     * - текущие табы и т.п.
     */
    analyticsUi: analyticsUiReducer,

    /**
     * Данные/метрики/ответы API, которые показаны в виджетах.
     * Можно дальше дробить по доменам.
     */
    analyticsData: analyticsDataReducer,
  },

  /**
   * В проде devTools отключаем, чтобы не светить стор.
   */
  devTools: (process.env.NODE_ENV || "development") !== "production",
});

/**
 * Тип корневого состояния аналитики.
 * Удобно использовать в хуках useSelector внутри analytics.
 */
export type AnalyticsRootState = ReturnType<typeof analyticsStore.getState>;

/**
 * Тип диспатча для analytics.
 * Можно сделать свой useAnalyticsDispatch на его основе.
 */
export type AnalyticsDispatch = typeof analyticsStore.dispatch;
