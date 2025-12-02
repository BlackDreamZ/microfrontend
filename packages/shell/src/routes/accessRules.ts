import type { UserRole } from "@mf/shared";

/**
 * Роли, которые имеют полный доступ ко всем маршрутам shell.
 * Сейчас это только super_admin, но список можно расширять.
 */
const SUPER_ROLES: UserRole[] = ["super_admin"];

/**
 * Правило доступа к конкретному роуту shell.
 *
 * ВАЖНО:
 * - это не роутинг удалённых приложений,
 * - это слой на уровне оболочки, чтобы не отдавать микрофронты тем,
 *   у кого нет нужной роли.
 */
interface RouteAccessRule {
  /**
   * Путь в приложении-хосте (без query, без hash).
   * Например: "/analytics" или "/reports".
   * Подзапросы тоже будут проверяться ("/analytics/foo" → правило "/analytics").
   */
  route: string;
  /**
   * Роли, которым разрешён доступ к этому пути.
   */
  roles: UserRole[];
}

/**
 * Явно ограниченные роуты.
 * Всё, чего здесь нет, считается доступным любому авторизованному пользователю.
 */
export const ROUTE_ACCESS_RULES: RouteAccessRule[] = [
  {
    route: "/analytics",
    roles: ["analytics_admin", "analytics_user"],
  },
  {
    route: "/reports",
    roles: ["reports_admin", "reports_user"],
  },
  // сюда можно добавить новые микрофронты, когда они появятся
];

/**
 * Проверяет, может ли пользователь с указанными ролями открыть данный путь.
 *
 * Алгоритм:
 * 1. Если у пользователя есть супер-роль — пускаем.
 * 2. Ищем правило, которое подходит под путь.
 *    - сначала точное совпадение (/analytics)
 *    - затем вложенные (/analytics/...")
 * 3. Если правила нет — пускаем (роут "общий").
 * 4. Если правило есть — пускаем только если хотя бы одна роль пользователя
 *    входит в список ролей правила.
 *
 * @param pathname текущий путь (например, из useLocation().pathname)
 * @param userRoles роли пользователя (как они пришли из auth)
 */
export function canUserAccessRoute(
  pathname: string,
  userRoles: UserRole[] = [],
): boolean {
  // 1. супер-роль — всегда можно
  if (userRoles.some((role) => SUPER_ROLES.includes(role))) {
    return true;
  }

  // 2. ищем правило для этого пути
  const matchedRule = ROUTE_ACCESS_RULES.find((rule) => {
    return pathname === rule.route || pathname.startsWith(rule.route + "/");
  });

  // 3. если нет явного правила — считаем, что маршрут открыт
  if (!matchedRule) {
    return true;
  }

  // 4. проверяем наличие хотя бы одной подходящей роли
  return userRoles.some((role) => matchedRule.roles.includes(role));
}
