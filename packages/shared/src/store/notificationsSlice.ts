import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { NotificationState, Notification } from "../types/global-store";
import { logger } from "../utils/logger";

/**
 * Базовое состояние для глобальных уведомлений.
 */
const initialState: NotificationState = {
  messages: [],
};

/**
 * Тип полезной нагрузки для добавления уведомления.
 * Компоненту НЕ нужно передавать id и timestamp — мы их создадим сами.
 */
type AddNotificationPayload = Omit<Notification, "id" | "timestamp">;

/**
 * Генерация идентификатора уведомления.
 * Используем crypto.randomUUID, если доступен (браузеры, новые рантаймы),
 * иначе — timestamp.
 */
function generateNotificationId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return Date.now().toString();
}

export const notificationsSlice = createSlice({
  name: "notifications",
  initialState,
  reducers: {
    /**
     * Добавляет новое уведомление в список.
     * На вход принимаем только тип и сообщение (и опционально что-то своё),
     * а id/timestamp проставляем здесь, чтобы формат был единым.
     */
    addMessage(state, action: PayloadAction<AddNotificationPayload>) {
      const newNotification: Notification = {
        ...action.payload,
        id: generateNotificationId(),
        timestamp: Date.now(),
      };

      logger.info("Добавлено уведомление", newNotification);
      state.messages.push(newNotification);
    },

    /**
     * Удаляет уведомление по id.
     */
    removeMessage(state, action: PayloadAction<string>) {
      state.messages = state.messages.filter(
        (notification) => notification.id !== action.payload,
      );
      logger.info("Уведомление закрыто", { id: action.payload });
    },

    /**
     * Полностью очищает список уведомлений.
     */
    clear(state) {
      state.messages = [];
      logger.info("Уведомления очищены");
    },
  },
});

export const notificationsReducer = notificationsSlice.reducer;
export const notificationsActions = notificationsSlice.actions;
