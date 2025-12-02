import React from "react";
import { useReportsDispatch, useReportsSelector } from "@/store/hooks";
import { fetchReportSamples } from "@/store/slices/reportsDataSlice";
import { useGlobalDispatch, globalActions, logger } from "@mf/shared";
import "./styles.css";

/**
 * Типы уведомлений, которые мы хотим показывать из модуля отчётов.
 * Совпадают с тем, что понимает shared.
 */
type NotificationKind = "info" | "warning" | "error";

/**
 * Страница 3 — демонстрация асинхронной загрузки данных в локальный стор
 * модуля Reports через createAsyncThunk.
 *
 * Плюс: отсюда же шлём глобальные уведомления в shell через @mf/shared.
 */
export const ReportsPageThree: React.FC = () => {
  // локальный Redux этого микрофронта
  const reportsDispatch = useReportsDispatch();

  // глобальный dispatch из shared — отсюда шлём уведомления
  const globalDispatch = useGlobalDispatch();

  // данные из локального стора отчётов
  const items = useReportsSelector((state) => state.reportsData.items);
  const isLoading = useReportsSelector((state) => state.reportsData.isLoading);
  const errorMessage = useReportsSelector(
    (state) => state.reportsData.errorMessage,
  );

  /**
   * Отправка уведомления в общий (shared) стор.
   * ВАЖНО: notificationsSlice сам подставит id и timestamp,
   * поэтому мы передаём только message и type — ровно то, что у него в типе.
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

  /**
   * Обработка клика по кнопке "Загрузить отчёты":
   * - диспатчим локальный thunk
   * - смотрим, чем он завершился
   * - шлём глобальное уведомление
   */
  const handleFetchReports = async () => {
    logger.info("Запуск загрузки примеров отчётов через UI");

    const result = await reportsDispatch(fetchReportSamples());

    // успешный вариант
    if (fetchReportSamples.fulfilled.match(result)) {
      showNotification(
        `Загружено ${result.payload.length} примеров отчётов`,
        "info",
      );
      logger.info("Примеры отчётов успешно загружены через UI", {
        количествоОтчётов: result.payload.length,
      });
      return;
    }

    // неуспешный вариант
    if (fetchReportSamples.rejected.match(result)) {
      showNotification("Ошибка загрузки примеров отчётов", "error");
      logger.error("Ошибка загрузки примеров отчётов через UI", {
        ошибка: result.error,
      });
    }
  };

  return (
    <section className="reports-card reports-page-three">
      <header className="reports-card-header">
        <h2 className="reports-card-title">Страница 3 — асинхронная загрузка</h2>
        <p className="reports-card-subtitle">
          Загрузка примеров отчётов через <code>createAsyncThunk</code>
        </p>
      </header>

      <div className="reports-toolbar">
        <button
          className="reports-button"
          onClick={handleFetchReports}
          disabled={isLoading}
        >
          {isLoading ? "Загрузка..." : "Загрузить примеры отчётов"}
        </button>
      </div>

      {errorMessage && <p className="reports-error">Ошибка: {errorMessage}</p>}

      {items.length > 0 && (
        <>
          <p className="reports-help-text">Загружено отчётов: {items.length}</p>
          <ul className="reports-list">
            {items.map((item) => (
              <li key={item.id} className="reports-list-item">
                <span className="reports-list-dot" />
                {item.title}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
};
