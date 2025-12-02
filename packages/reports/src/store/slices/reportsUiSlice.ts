import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export interface ReportsUiState {
  /**
   * Открыт ли левый сайдбар внутри модуля отчётов.
   * Это локальное состояние модуля, не глобальное.
   */
  isSidebarOpen: boolean;
}

const initialState: ReportsUiState = {
  isSidebarOpen: true,
};

const reportsUiSlice = createSlice({
  name: "reportsUi",
  initialState,
  reducers: {
    /**
     * Переключить текущее состояние (open/close)
     */
    toggleSidebar(state) {
      state.isSidebarOpen = !state.isSidebarOpen;
    },

    /**
     * Установить конкретное состояние сайдбара
     */
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.isSidebarOpen = action.payload;
    },
  },
});

export const { toggleSidebar, setSidebarOpen } = reportsUiSlice.actions;
export default reportsUiSlice.reducer;
