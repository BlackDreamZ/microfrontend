import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

import type { AnalyticsRootState, AnalyticsDispatch } from "../store/analyticsStore";
import { toggleSidebar } from "../store/slices/analyticsUiSlice";

import { useGlobalSelector, GlobalState, logger } from "@mf/shared";

/**
 * Каркас (layout) аналитического микрофронта.
 * Здесь:
 * - собственный (локальный) сайдбар аналитики
 * - верхняя панель с названием модуля
 * - связь с глобальным стором (показываем пользователя и тему)
 *
 * ВАЖНО: пути начинаются с /analytics/... — это совпадает с тем,
 * как dashboard монтирует этот remote.
 */
interface AnalyticsLayoutProps {
  children: React.ReactNode;
}

export const AnalyticsLayout: React.FC<AnalyticsLayoutProps> = ({ children }) => {
  // локальный redux этого модуля
  const analyticsDispatch = useDispatch<AnalyticsDispatch>();
  const analyticsUiState = useSelector(
    (state: AnalyticsRootState) => state.analyticsUi,
  );

  // глобальные данные из shell'а (через window.__GLOBAL_STORE__)
  const globalUser = useGlobalSelector(
    (state: GlobalState) => state.auth.user,
  );
  const globalTheme = useGlobalSelector(
    (state: GlobalState) => state.app.theme,
  );

  const location = useLocation();

  const handleToggleSidebar = () => {
    const nextState = !analyticsUiState.isSidebarOpen;
    logger.info("Аналитика: переключение сайдбара", {
      новоеСостояние: nextState,
    });
    analyticsDispatch(toggleSidebar());
  };

  return (
    <div className="analytics-root">
      {/* Верхняя панель аналитики */}
      <header className="analytics-header">
        <button
          className="analytics-button secondary"
          onClick={handleToggleSidebar}
          aria-label={
            analyticsUiState.isSidebarOpen ? "Скрыть меню" : "Показать меню"
          }
        >
          {analyticsUiState.isSidebarOpen ? "✕" : "☰"}
        </button>

        <div className="analytics-header-title">
          Analytics
          <span className="analytics-header-subtitle">
            {globalUser
             ? ` · ${globalUser.email || globalUser.name || "user"}`
             : " · guest"}
            {globalTheme ? ` · тема: ${globalTheme}` : ""}
          </span>
        </div>
        <div/>
      </header>

      {/* Основная раскладка: сайдбар + контент */}
      <div
        className={`analytics-layout ${
          analyticsUiState.isSidebarOpen ? "with-sidebar" : ""
        }`}
      >
        {analyticsUiState.isSidebarOpen && (
          <aside className="analytics-sidebar">
            <nav>
              <ul>
                <li>
                  <NavLink
                    to="/analytics"
                    end
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    🏠 Главная
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/analytics/page-one"
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    🔢 Страница 1 (счётчик)
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/analytics/page-two"
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    📝 Страница 2 (список)
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/analytics/page-three"
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    ⚡ Страница 3 (async)
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/analytics/charts-demo"
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    📊 Демо графики
                  </NavLink>
                </li>
              </ul>
            </nav>

            <div className="analytics-current-path">
              📍 Путь: {location.pathname}
            </div>
          </aside>
        )}

        <main className="analytics-content">{children}</main>
      </div>
    </div>
  );
};
