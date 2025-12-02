import { useGlobalSelector } from "./useGlobalStore";
import type { UserRole } from "../types/global-store";

/**
 * Хук для работы с ролями текущего пользователя.
 * Предполагается, что в глобальном сторе подключён редьюсер `auth`
 * из пакета `@mf/shared`.
 *
 * Позволяет:
 * - узнать, авторизован ли пользователь;
 * - получить текущего пользователя;
 * - проверить наличие конкретной роли;
 * - проверить наличие хотя бы одной роли из набора.
 */
export function useRoles() {
  const authState = useGlobalSelector((state) => state.auth);

  /**
   * Проверка, обладает ли текущий пользователь указанной ролью.
   */
  const hasRole = (role: UserRole): boolean => {
    if (!authState) return false;
    return authState.roles.includes(role);
  };

  /**
   * Проверка, обладает ли пользователь хотя бы одной ролью из списка.
   */
  const hasAnyRole = (roles: UserRole[]): boolean => {
    if (!authState) return false;
    return roles.some((role) => authState.roles.includes(role));
  };

  return {
    hasRole,
    hasAnyRole,
    currentUser: authState?.user ?? null,
    currentRoles: authState?.roles ?? [],
    isAuthenticated: authState?.isAuthenticated ?? false,
  };
}
