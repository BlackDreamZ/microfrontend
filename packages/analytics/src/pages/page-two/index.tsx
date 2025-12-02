import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type {
  AnalyticsDispatch,
  AnalyticsRootState,
} from "../../store/analyticsStore";
import {
  addItem,
  clearItems,
} from "../../store/slices/analyticsDataSlice";
import {
  useGlobalDispatch,
  globalActions,
} from "@mf/shared";
import { logger } from "@mf/shared";
import "./styles.css";

type NotificationKind = "info" | "warning" | "error";

/**
 * Страница 2 — показывает работу с локальным стором модуля:
 * - добавление элемента
 * - очистка
 * и отправку глобальных уведомлений в shell.
 */
export const AnalyticsPageTwo: React.FC = () => {
  const analyticsDispatch = useDispatch<AnalyticsDispatch>();
  const globalDispatch = useGlobalDispatch();

  const items = useSelector(
    (state: AnalyticsRootState) => state.analyticsData.items,
  );

  const [newItemTitle, setNewItemTitle] = useState<string>("");

  /**
   * Отправляем уведомление в глобальный стор.
   * id/timestamp не передаём — shared-слайс сам их заполнит.
   */
  const showNotification = (
    message: string,
    type: NotificationKind = "info",
  ) => {
    globalDispatch(
      globalActions.notifications.addMessage({
        type,
        message,
      }),
    );
  };

  const handleAddItem = () => {
    const trimmedTitle = newItemTitle.trim();

    if (!trimmedTitle) {
      showNotification("Введите название элемента", "warning");
      return;
    }

    analyticsDispatch(addItem({ title: trimmedTitle }));
    showNotification(`Элемент «${trimmedTitle}» добавлен`, "info");

    logger.info("Analytics: элемент добавлен через UI", {
      элемент: trimmedTitle,
    });

    setNewItemTitle("");
  };

  const handleClearItems = () => {
    if (items.length === 0) {
      showNotification("Список уже пуст", "info");
      return;
    }

    analyticsDispatch(clearItems());
    showNotification("Все элементы очищены", "info");

    logger.info("Analytics: список элементов очищен через UI", {
      былоЭлементов: items.length,
    });
  };

  const handleInputKeyDown = (event: React.KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      handleAddItem();
    }
  };

  return (
    <section className="analytics-card analytics-page-two">
      <header className="analytics-card-header">
        <h2 className="analytics-card-title">Страница 2 — список</h2>
        <p className="analytics-card-subtitle">
          Добавление и очистка элементов в локальном сторе
        </p>
      </header>

      <div className="analytics-toolbar">
        <input
          className="analytics-input"
          type="text"
          value={newItemTitle}
          onChange={(event) => setNewItemTitle(event.target.value)}
          onKeyDown={handleInputKeyDown}
          placeholder="Название элемента"
          aria-label="Название нового элемента"
        />

        <button
          type="button"
          className="analytics-button"
          onClick={handleAddItem}
        >
          Добавить
        </button>

        <button
          type="button"
          className="analytics-button secondary"
          onClick={handleClearItems}
        >
          Очистить
        </button>
      </div>

      {items.length === 0 ? (
        <div className="analytics-empty">
          <div className="analytics-empty-title">Список пуст</div>
          <div className="analytics-empty-subtitle">
            Добавьте первый элемент с помощью формы выше
          </div>
        </div>
      ) : (
         <ul className="analytics-list">
           {items.map((item) => (
             <li key={item.id} className="analytics-list-item">
               <span className="analytics-list-dot" />
               {item.title}
             </li>
           ))}
         </ul>
       )}
    </section>
  );
};
