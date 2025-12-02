/**
 * Роли, которые поддерживает система.
 * Здесь перечисляются только “технические” идентификаторы ролей,
 * а не отображаемые названия.
 */
export type UserRole =
  | "super_admin"
  | "analytics_admin"
  | "analytics_user"
  | "reports_admin"
  | "reports_user";

/**
 * Пользователь глобальной системы.
 */
export interface User {
  id: string;
  name: string;
  email: string;
  /**
   * У пользователя может быть несколько ролей.
   */
  roles: UserRole[];
}

/**
 * Состояние авторизации.
 */
export interface AuthState {
  /**
   * Текущий авторизованный пользователь.
   * Если null — пользователь не авторизован.
   */
  user: User | null;
  /**
   * Флаг успешной аутентификации.
   */
  isAuthenticated: boolean;
  /**
   * Роли пользователя дублируются здесь, чтобы их было проще читать
   * в UI-компонентах без глубокого доступа к user.
   */
  roles: UserRole[];
}

/**
 * Состояние приложения (глобальный UI-слой).
 */
export interface AppState {
  theme: string;
  language: string;
  isLoading: boolean;
  sidebarOpen: boolean;
}

/**
 * Тип уведомления.
 */
export type NotificationType = "info" | "warning" | "error";

/**
 * Уведомление в глобальной системе.
 */
export interface Notification {
  id: string;
  type: NotificationType;
  message: string;
  timestamp: number;
}

/**
 * Состояние уведомлений.
 */
export interface NotificationState {
  messages: Notification[];
}

/**
 * Глобальное состояние приложения, доступное всем микрофронтам.
 */
export interface GlobalState {
  auth: AuthState;
  app: AppState;
  notifications: NotificationState;
}

/**
 * Общий тип экшена. Оставляем максимально широким,
 * чтобы микрофронты могли диспатчить свои действия.
 */
export interface GlobalAction {
  type: string;
  payload?: unknown;
}
