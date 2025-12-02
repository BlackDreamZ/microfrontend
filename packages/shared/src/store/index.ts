import { authReducer, authActions } from "./authSlice";
import { appReducer, appActions } from "./appSlice";
import { notificationsReducer, notificationsActions } from "./notificationsSlice";

/**
 * Редьюсеры, которые должны быть подключены в корневом приложении (host),
 * либо в любом месте, где собирается общий Redux-стор для микрофронтов.
 */
export {
  authReducer,
  appReducer,
  notificationsReducer,
};

/**
 * Экшены по областям.
 * Можно импортировать точечно:
 *   import { authActions } from "@mf/shared";
 */
export {
  authActions,
  appActions,
  notificationsActions,
};

/**
 * Удобная "собранная" структура экшенов.
 * Можно делать так:
 *   dispatch(globalActions.auth.setUser(...))
 *   dispatch(globalActions.notifications.addMessage(...))
 */
export const globalActions = {
  auth: authActions,
  app: appActions,
  notifications: notificationsActions,
};
