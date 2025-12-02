import { createAsyncThunk, createSlice, PayloadAction } from "@reduxjs/toolkit";
import { logger } from "@mf/shared";

/**
 * Один элемент данных для аналитики.
 * В реальном проекте тут, скорее всего, будет больше полей.
 */
export interface AnalyticsItem {
  id: string;
  title: string;
}

/**
 * Состояние с данными/результатами аналитики.
 */
export interface AnalyticsDataState {
  counter: number;
  items: AnalyticsItem[];
  isLoading: boolean;
  errorMessage: string | null;
}

/**
 * Начальное состояние.
 */
const initialState: AnalyticsDataState = {
  counter: 0,
  items: [],
  isLoading: false,
  errorMessage: null,
};

/**
 * Демо-асинхронная загрузка данных.
 * Типизируем rejectWithValue, чтобы в reducer не было any.
 */
export const fetchDemoItems = createAsyncThunk<
  AnalyticsItem[],
  void,
  { rejectValue: string }
>("analyticsData/fetchDemoItems", async (_: void, { rejectWithValue }) => {
  try {
    logger.info("Начало загрузки демо-данных аналитики");

    // имитация сети
    await new Promise((resolve) => setTimeout(resolve, 600));

    const demoItems: AnalyticsItem[] = [
      { id: "1", title: "Первый элемент" },
      { id: "2", title: "Второй элемент" },
      { id: "3", title: "Третий элемент" },
    ];

    logger.info("Демо-данные аналитики успешно загружены", {
      количествоЭлементов: demoItems.length,
    });

    return demoItems;
  } catch (error) {
    logger.error("Ошибка загрузки демо-данных аналитики", {
      ошибка: error instanceof Error ? error.message : String(error),
    });
    return rejectWithValue("Не удалось загрузить данные");
  }
});

const analyticsDataSlice = createSlice({
  name: "analyticsData",
  initialState,
  reducers: {
    /**
     * Простой пример локального стейта — счётчик.
     */
    incrementCounter(state) {
      state.counter += 1;
      logger.info("Счётчик аналитики увеличен", {
        новоеЗначение: state.counter,
      });
    },

    /**
     * Добавление нового элемента в список.
     * id генерируем тут, чтобы не требовать его снаружи.
     */
    addItem(state, action: PayloadAction<{ title: string }>) {
      const newItem: AnalyticsItem = {
        id: String(Date.now()),
        title: action.payload.title,
      };

      state.items.push(newItem);

      logger.info("Элемент добавлен в аналитику", {
        элемент: newItem.title,
        всегоЭлементов: state.items.length,
      });
    },

    /**
     * Полная очистка списка.
     */
    clearItems(state) {
      const itemsCount = state.items.length;
      state.items = [];
      logger.info("Все элементы аналитики очищены", {
        былоЭлементов: itemsCount,
      });
    },
  },
  extraReducers: (builder) => {
    builder
    .addCase(fetchDemoItems.pending, (state) => {
      state.isLoading = true;
      state.errorMessage = null;
      logger.info("Загрузка элементов аналитики начата");
    })
    .addCase(fetchDemoItems.fulfilled, (state, action) => {
      state.isLoading = false;
      state.items = action.payload;
      logger.info("Элементы аналитики успешно загружены", {
        количествоЭлементов: action.payload.length,
      });
    })
    .addCase(fetchDemoItems.rejected, (state, action) => {
      state.isLoading = false;
      // если reject был через rejectWithValue — берём его
      state.errorMessage = action.payload ?? "Ошибка загрузки";
      logger.error("Ошибка загрузки элементов аналитики", {
        ошибка: state.errorMessage,
      });
    });
  },
});

export const { incrementCounter, addItem, clearItems } =
               analyticsDataSlice.actions;

export const analyticsDataReducer = analyticsDataSlice.reducer;
