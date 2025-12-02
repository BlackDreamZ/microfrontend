// packages/shared/src/components/NotificationToast/NotificationToast.tsx

import React, { useEffect } from "react";
import { useGlobalSelector, useGlobalDispatch } from "../../hooks/useGlobalStore";
import { globalActions } from "../../store";
import "./NotificationToast.css";

/**
 * Через сколько миллисекунд автоматически скрывать уведомление.
 */
const AUTO_HIDE_MS = 5000;

/**
 * Глобальный компонент для отображения уведомлений.
 *
 * Источник данных — глобальный Redux-стор, который хост кладёт в window.
 * Любой микрофронт может сделать:
 *
 *   dispatch(globalActions.notifications.addMessage({ ... }))
 *
 * — и уведомление появится здесь.
 */
export const NotificationToast: React.FC = () => {
  const notifications = useGlobalSelector((state) => state.notifications.messages);
  const dispatch = useGlobalDispatch();

  /**
   * Автоудаление уведомлений.
   *
   * Сейчас сделано просто: на каждый список уведомлений вешаем свои таймеры.
   * Это нормально при небольшом количестве сообщений.
   */
  useEffect(() => {
    if (!notifications || notifications.length === 0) {
      return;
    }

    const timers = notifications.map((notification) => {
      return window.setTimeout(() => {
        dispatch(globalActions.notifications.removeMessage(notification.id));
      }, AUTO_HIDE_MS);
    });

    return () => {
      timers.forEach((timerId) => window.clearTimeout(timerId));
    };
  }, [notifications, dispatch]);

  /**
   * Закрыть одно уведомление вручную.
   */
  const handleClose = (id: string) => {
    dispatch(globalActions.notifications.removeMessage(id));
  };

  /**
   * Очистить все уведомления.
   */
  const handleClearAll = () => {
    dispatch(globalActions.notifications.clear());
  };

  if (!notifications || notifications.length === 0) {
    return null;
  }

  return (
    <div className="notification-toast-container">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`notification-toast notification-toast--${notification.type}`}
        >
          <div className="notification-toast__content">
            <div className="notification-toast__message">
              {notification.message}
            </div>
            <button
              type="button"
              className="notification-toast__close"
              onClick={() => handleClose(notification.id)}
            >
              ×
            </button>
          </div>
          {/* Если понадобятся дата/время — можно вернуть этот блок */}
          {/* <div className="notification-toast__time">
           {new Date(notification.timestamp).toLocaleTimeString()}
           </div> */}
        </div>
      ))}

      <button
        type="button"
        className="notification-toast__clear-all"
        onClick={handleClearAll}
      >
        Очистить всё
      </button>
    </div>
  );
};

export default NotificationToast;
