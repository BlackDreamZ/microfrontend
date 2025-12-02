/**
 * =========================
 * Типы
 * =========================
 */
export * from "./types/global-store";

/**
 * =========================
 * Глобальный стор и экшены
 * (auth, app, notifications и т.п.)
 * =========================
 */
export * from "./store";

/**
 * =========================
 * Хуки
 * =========================
 */
export * from "./hooks/useGlobalStore";
export * from "./hooks/useRoles";

/**
 * =========================
 * Утилиты
 * =========================
 */
export * from "./utils/logger";
export * from "./utils/runtimeFederation";

/**
 * =========================
 * Общие компоненты
 * =========================
 */
export { default as ErrorBoundary } from "./components/ErrorBoundary/ErrorBoundary";
export { default as NotificationToast } from "./components/NotificationToast/NotificationToast";
export { RoleMultiSelect } from "./components/RoleMultiSelect/RoleMultiSelect";
