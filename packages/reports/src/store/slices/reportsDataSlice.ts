import {
  createSlice,
  createAsyncThunk,
  nanoid,
  PayloadAction,
} from "@reduxjs/toolkit";
import { logger } from "@mf/shared";

export interface ReportsItem {
  id: string;
  title: string;
}

export interface ReportsDataState {
  counter: number;
  items: ReportsItem[];
  isLoading: boolean;
  errorMessage: string | null;
}

const initialState: ReportsDataState = {
  counter: 0,
  items: [],
  isLoading: false,
  errorMessage: null,
};

/**
 * Асинхронная загрузка демо-отчётов.
 * В реале тут мог бы быть fetch к API.
 */
export const fetchReportSamples = createAsyncThunk<
  ReportsItem[],
  void,
  { rejectValue: string }
>("reportsData/fetchReportSamples", async (_, { rejectWithValue }) => {
  try {
    logger.info("Начало загрузки примеров отчётов");
    // имитируем сеть
    await new Promise((resolve) => setTimeout(resolve, 800));

    const sampleReports: ReportsItem[] = [
      { id: nanoid(), title: "Отчёт: продажи за квартал" },
      { id: nanoid(), title: "Отчёт: активность пользователей" },
      { id: nanoid(), title: "Отчёт: маркетинговые кампании" },
    ];

    logger.info("Примеры отчётов успешно загружены", {
      количествоОтчётов: sampleReports.length,
    });

    return sampleReports;
  } catch (error) {
    logger.error("Ошибка загрузки примеров отчётов", { ошибка: error });
    return rejectWithValue("Не удалось загрузить примеры отчётов");
  }
});

const reportsDataSlice = createSlice({
  name: "reportsData",
  initialState,
  reducers: {
    incrementCounter(state) {
      state.counter += 1;
      logger.info("Счётчик отчётов увеличен", {
        новоеЗначение: state.counter,
      });
    },
    addItem(state, action: PayloadAction<{ title: string }>) {
      const newItem: ReportsItem = {
        id: nanoid(),
        title: action.payload.title,
      };
      state.items.push(newItem);
      logger.info("Отчёт добавлен", {
        отчёт: newItem.title,
        всегоОтчётов: state.items.length,
      });
    },
    clearItems(state) {
      const was = state.items.length;
      state.items = [];
      logger.info("Все отчёты очищены", { былоОтчётов: was });
    },
  },
  extraReducers: (builder) => {
    builder
    .addCase(fetchReportSamples.pending, (state) => {
      state.isLoading = true;
      state.errorMessage = null;
      logger.info("Загрузка примеров отчётов начата");
    })
    .addCase(fetchReportSamples.fulfilled, (state, action) => {
      state.isLoading = false;
      state.items = action.payload;
      logger.info("Примеры отчётов успешно загружены", {
        количествоОтчётов: action.payload.length,
      });
    })
    .addCase(fetchReportSamples.rejected, (state, action) => {
      state.isLoading = false;
      // если мы кинули rejectWithValue — берём его, иначе fallback
      state.errorMessage =
        action.payload ?? action.error.message ?? "Ошибка загрузки";
      logger.error("Ошибка загрузки примеров отчётов", {
        ошибка: state.errorMessage,
      });
    });
  },
});

export const { incrementCounter, addItem, clearItems } =
               reportsDataSlice.actions;
export default reportsDataSlice.reducer;
