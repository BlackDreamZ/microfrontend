import React from "react";
import { useDispatch, useSelector } from "react-redux";
import type {
  AnalyticsDispatch,
  AnalyticsRootState,
} from "../../store/analyticsStore";
import { fetchDemoItems } from "../../store/slices/analyticsDataSlice";
import { useGlobalDispatch, globalActions } from "@mf/shared";
import { logger } from "@mf/shared";
import "./styles.css";

type NotificationKind = "info" | "warning" | "error";

/**
 * Страница, которая показывает:
 * 1) локальный async через createAsyncThunk
 * 2) и то, что микрофронт умеет слать глобальные уведомления в shell
 */
export const AnalyticsPageThree: React.FC = () => {
  // локальный стор analytics
  const analyticsDispatch = useDispatch<AnalyticsDispatch>();

  // глобальный стор (из shell/@mf/shared)
  const globalDispatch = useGlobalDispatch();

  // локальные данные
  const items = useSelector(
    (state: AnalyticsRootState) => state.analyticsData.items,
  );
  const isLoading = useSelector(
    (state: AnalyticsRootState) => state.analyticsData.isLoading,
  );
  const errorMessage = useSelector(
    (state: AnalyticsRootState) => state.analyticsData.errorMessage,
  );

  /**
   * Отправка глобального уведомления.
   * В payload мы НЕ передаём id и timestamp — слайс сам их поставит.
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

  const handleFetchItems = async () => {
    logger.info("Analytics: запуск загрузки демо-данных через UI");

    const resultAction = await analyticsDispatch(fetchDemoItems());

    if (fetchDemoItems.fulfilled.match(resultAction)) {
      const loadedItems = resultAction.payload;
      showNotification(
        `Загружено ${loadedItems.length} элементов (локально в analytics)`,
        "info",
      );
      logger.info("Analytics: демо-данные успешно загружены через UI", {
        количествоЭлементов: loadedItems.length,
      });
      return;
    }

    if (fetchDemoItems.rejected.match(resultAction)) {
      showNotification("Ошибка загрузки элементов", "error");
      logger.error("Analytics: ошибка загрузки демо-данных через UI", {
        ошибка: resultAction.error,
      });
    }
  };

  return (
    <section className="analytics-card analytics-page-three">
      <header className="analytics-card-header">
        <h2 className="analytics-card-title">Страница 3 — асинхронная загрузка</h2>
        <p className="analytics-card-subtitle">
          Демонстрация createAsyncThunk и глобальных уведомлений
        </p>
      </header>

      <div className="analytics-toolbar">
        <button
          type="button"
          className="analytics-button"
          onClick={handleFetchItems}
          disabled={isLoading}
        >
          {isLoading ? "Загрузка..." : "Загрузить элементы"}
        </button>
      </div>

      {errorMessage && (
        <p className="analytics-error">Ошибка: {errorMessage}</p>
      )}

      {items.length > 0 && (
        <>
          <p className="analytics-help-text">
            Загружено элементов: {items.length}
          </p>
          <ul className="analytics-list">
            {items.map((item) => (
              <li key={item.id} className="analytics-list-item">
                <span className="analytics-list-dot" />
                {item.title}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};
