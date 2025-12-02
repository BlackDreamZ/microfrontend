// packages/reports/src/store/reportsStore.ts
import { configureStore } from "@reduxjs/toolkit";
import reportsUiReducer from "./slices/reportsUiSlice";
import reportsDataReducer from "./slices/reportsDataSlice";

/**
 * Локальный Redux-стор модуля Reports.
 * Живёт внутри микрофронта и не конфликтует с глобальным стором shell/dashboard.
 */
export const reportsStore = configureStore({
  reducer: {
    reportsUi: reportsUiReducer,
    reportsData: reportsDataReducer,
  },
  devTools: (process.env.NODE_ENV || "development") !== "production",
});

/** Корневой тип стора отчётов */
export type ReportsRootState = ReturnType<typeof reportsStore.getState>;
/** Тип dispatch для отчётов */
export type ReportsDispatch = typeof reportsStore.dispatch;
