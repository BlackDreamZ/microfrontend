import React from "react";
import "./DashboardStatus.css";

/**
 * Список поддерживаемых статусов загрузки dashboard.
 * - loading  — идёт загрузка remoteEntry.js / модуля
 * - error    — удалённый модуль не загрузился или упал
 * - success  — (резерв) можно использовать, если хочешь явно показать успех
 */
export type DashboardStatusType = "loading" | "error" | "success";

interface DashboardStatusProps {
  /**
   * Текущий статус загрузки.
   */
  status: DashboardStatusType;
  /**
   * Дополнительное сообщение, если нужно показать текст ошибки с сервера
   * или более детальное описание.
   */
  message?: string;
  /**
   * Обработчик ручного ретрая. Показывается только в error-состоянии.
   */
  onRetry?: () => void;
  /**
   * Обработчик выхода из системы. Показывается в error-состоянии,
   * чтобы пользователь мог вернуться к авторизации.
   */
  onLogout?: () => void;
  /**
   * Флаг “сейчас повторно грузим”, чтобы задизейблить кнопку и показать текст.
   */
  isRetrying?: boolean;
}

export const DashboardStatus: React.FC<DashboardStatusProps> = ({
                                                                  status,
                                                                  message,
                                                                  onRetry,
                                                                  onLogout,
                                                                  isRetrying = false,
                                                                }) => {
  /**
   * Формируем отображаемые заголовок/текст/флаги по статусу.
   * Так удобнее, чем держать это в JSX.
   */
  const getStatusContent = () => {
    switch (status) {
      case "loading":
        return {
          title: "Загрузка Dashboard",
          text: message || "Идёт загрузка приложения…",
          showActions: false,
        };
      case "error":
        return {
          title: "Dashboard недоступен",
          text: message || "Не удалось загрузить приложение.",
          showActions: true,
        };
      case "success":
        return {
          title: "Dashboard загружен",
          text: message || "Приложение готово к работе.",
          showActions: false,
        };
      default:
        return {
          title: "Неизвестный статус",
          text: "Произошла непредвиденная ошибка.",
          showActions: true,
        };
    }
  };

  const content = getStatusContent();

  return (
    <div className={`dashboard-status dashboard-status--${status}`}>
      <div className="dashboard-status-content">
        {status === "loading" && <div className="dashboard-status-spinner" />}
        <h2 className="dashboard-status-title">{content.title}</h2>
        <p className="dashboard-status-message">{content.text}</p>

        {content.showActions && (
          <div className="dashboard-status-actions">
            {onRetry && (
              <button
                type="button"
                className="dashboard-status-btn dashboard-status-btn--primary"
                onClick={onRetry}
                disabled={isRetrying}
              >
                {isRetrying ? "Загрузка..." : "Попробовать снова"}
              </button>
            )}

            {onLogout && (
              <button
                type="button"
                className="dashboard-status-btn dashboard-status-btn--secondary"
                onClick={onLogout}
              >
                Выйти
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
