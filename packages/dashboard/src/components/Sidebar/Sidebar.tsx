// packages/dashboard/src/components/Sidebar/Sidebar.tsx

import React from "react";
import { NavLink } from "react-router-dom";
import { useModulesStatus } from "../../context/ModulesStatusContext";
import { REMOTE_MODULES } from "../../utils/remoteModulesRegistry";
import { useRoles } from "@mf/shared";
import "./Sidebar.css";

/**
 * Боковое меню дашборда.
 *
 * Показывает:
 * - системные (core) пункты, которые всегда доступны;
 * - федеративные модули из реестра REMOTE_MODULES.
 *
 * ВАЖНО:
 * - клик блокируем ТОЛЬКО если у пользователя нет нужной роли;
 * - если роль есть, но модуль ещё грузится / недоступен — переход разрешён,
 *   сам модуль покажет свой экран ошибки.
 */
const Sidebar: React.FC = () => {
  const { getStatus } = useModulesStatus();
  const { hasRole, hasAnyRole } = useRoles();

  /**
   * Статичные пункты меню — живут внутри dashboard и не зависят от remote.
   */
  const coreMenuItems = [
    { to: "/", label: "Главная", icon: "🏠" },
  ];

  /**
   * Пункты для динамических remote-модулей.
   * Берём из общего реестра, путь чистим от /*.
   */
  const federatedMenuItems = REMOTE_MODULES.map((remote) => {
    const cleanedPath = remote.routePath.replace("/*", "");
    return {
      to: cleanedPath,
      label: remote.moduleName,
      moduleName: remote.moduleName,
    };
  });

  /**
   * Проверка прав на уровне sidebar.
   * Та же логика, что и в DashboardHome: роль → доступ к модулю.
   */
  const hasDashboardAccessToModule = (moduleName: string): boolean => {
    // супер-админ видит всё
    if (hasRole("super_admin")) return true;

    switch (moduleName) {
      case "Analytics":
        return hasAnyRole(["analytics_admin", "analytics_user"]);
      case "Reports":
        return hasAnyRole(["reports_admin", "reports_user"]);
      default:
        // для неизвестных модулей по умолчанию скрываем
        return false;
    }
  };

  /**
   * Рисуем маленький индикатор состояния модуля.
   * Это только информирование, а не блокировка клика.
   */
  const renderModuleStatus = (moduleName: string, hasAccess: boolean) => {
    if (!hasAccess) {
      return (
        <div className="module-status-container">
          <div className="status-dot denied" />
          <span className="status-text denied">Нет доступа</span>
        </div>
      );
    }

    const status = getStatus(moduleName);

    if (status === "loading") {
      return (
        <div className="module-status-container">
          <div className="status-dot loading" />
          <span className="status-text">Загрузка</span>
        </div>
      );
    }

    if (status === "available") {
      return (
        <div className="module-status-container">
          <div className="status-dot ready" />
          <span className="status-text">Доступен</span>
        </div>
      );
    }

    // unavailable, пустой URL и т.п.
    return (
      <div className="module-status-container">
        <div className="status-dot error" />
        <span className="status-text">Недоступен</span>
      </div>
    );
  };

  return (
    <nav className="dashboard-sidebar">
      <div className="sidebar-header">
        <h3>Навигация</h3>
      </div>

      <ul className="sidebar-menu">
        {/* core-пункты */}
        {coreMenuItems.map((item, index) => (
          <li
            key={item.to}
            className="menu-item"
            style={{ animationDelay: `${(index + 1) * 0.1}s` }}
          >
            <NavLink
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `menu-link ${isActive ? "active" : ""}`
              }
            >
              <div className="menu-content">
                <span className="menu-icon">{item.icon}</span>
                <span className="menu-label">{item.label}</span>
              </div>
            </NavLink>
          </li>
        ))}

        {/* федеративные модули */}
        {federatedMenuItems.map((item, index) => {
          const userHasAccess = hasDashboardAccessToModule(item.moduleName);

          return (
            <li
              key={item.to}
              className="menu-item"
              style={{
                animationDelay: `${(coreMenuItems.length + index + 1) * 0.1}s`,
              }}
            >
              {userHasAccess ? (
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    `menu-link ${isActive ? "active" : ""}`
                  }
                >
                  <div className="menu-content">
                    <span className="menu-icon">📦</span>
                    <span className="menu-label">{item.label}</span>
                  </div>
                  {renderModuleStatus(item.moduleName, userHasAccess)}
                </NavLink>
              ) : (
                 <div className="menu-link disabled">
                   <div className="menu-content">
                     <span className="menu-icon">📦</span>
                     <span className="menu-label">{item.label}</span>
                   </div>
                   {renderModuleStatus(item.moduleName, userHasAccess)}
                 </div>
               )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default Sidebar;
