import { createSlice, PayloadAction } from "@reduxjs/toolkit";

/**
 * UI-состояние именно аналитического модуля.
 * Тут живёт то, что не надо тащить в общий shell (локальные панели, вкладки и т.п.).
 */
export interface AnalyticsUiState {
  /**
   * Открыта ли боковая панель аналитики.
   * Это НЕ глобальный сайдбар shell — это внутренняя панель модуля.
   */
  isSidebarOpen: boolean;
}

/**
 * Начальное состояние UI.
 */
const initialState: AnalyticsUiState = {
  isSidebarOpen: true,
};

const analyticsUiSlice = createSlice({
  name: "analyticsUi",
  initialState,
  reducers: {
    /**
     * Установить конкретное состояние сайдбара.
     */
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.isSidebarOpen = action.payload;
    },

    /**
     * Переключить сайдбар.
     */
    toggleSidebar(state) {
      state.isSidebarOpen = !state.isSidebarOpen;
    },
  },
});

export const { setSidebarOpen, toggleSidebar } = analyticsUiSlice.actions;
export const analyticsUiReducer = analyticsUiSlice.reducer;
