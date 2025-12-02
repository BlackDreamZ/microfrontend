import React from "react";
import { NavLink, useLocation } from "react-router-dom";
import { useGlobalSelector, logger, GlobalState } from "@mf/shared";
import { useReportsDispatch, useReportsSelector } from "@/store/hooks";
import { toggleSidebar } from "@/store/slices/reportsUiSlice";

interface ReportsLayoutProps {
  children: React.ReactNode;
}

/**
 * Базовый layout модуля Reports:
 * - собственный сайдбар страниц модуля (home, page-one, page-two, ...)
 * - верхняя панель с кнопкой свернуть/раскрыть
 * - подтягиваем пользователя и тему из ГЛОБАЛЬНОГО стора,
 *   чтобы модуль выглядел “частью системы”
 */
export const ReportsLayout: React.FC<ReportsLayoutProps> = ({ children }) => {
  // локальный стор отчётов
  const reportsDispatch = useReportsDispatch();
  const uiState = useReportsSelector((state) => state.reportsUi);

  // глобальный стор (shell/dashboard)
  const globalUser = useGlobalSelector((state: GlobalState) => state.auth.user);
  const globalTheme = useGlobalSelector((state: GlobalState) => state.app.theme);

  const location = useLocation();

  const handleToggleSidebar = () => {
    const nextState = !uiState.isSidebarOpen;
    logger.info("Переключение сайдбара отчётов", { новоеСостояние: nextState });
    reportsDispatch(toggleSidebar());
  };

  return (
    <div className="reports-root">
      <header className="reports-header">
        <button
          className="reports-button secondary"
          onClick={handleToggleSidebar}
          aria-label={uiState.isSidebarOpen ? "Скрыть меню" : "Показать меню"}
        >
          {uiState.isSidebarOpen ? "✕" : "☰"}
        </button>

        <div className="reports-header-title">
          Reports
          <span className="reports-header-subtitle">
            {globalUser ? ` · ${globalUser.email || globalUser.name || "user"}` : " · guest"}
            {globalTheme ? ` · тема: ${globalTheme}` : ""}
          </span>
        </div>

        {/* оставляем пустой блок для выравнивания, как просил */}
        <div />
      </header>

      <div className={`reports-layout ${uiState.isSidebarOpen ? "with-sidebar" : ""}`}>
        {uiState.isSidebarOpen && (
          <aside className="reports-sidebar">
            <nav>
              <ul>
                <li>
                  <NavLink
                    to="/reports"
                    end
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    🏠 Главная
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/reports/page-one"
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    🔢 Страница 1 (счётчик)
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/reports/page-two"
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    📝 Страница 2 (список)
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/reports/page-three"
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    ⚡ Страница 3 (async)
                  </NavLink>
                </li>
                <li>
                  <NavLink
                    to="/reports/crash-demo"
                    className={({ isActive }) => (isActive ? "active" : "")}
                  >
                    💥 Страница краша
                  </NavLink>
                </li>
              </ul>
            </nav>

            <div className="reports-current-path">📍 Путь: {location.pathname}</div>
          </aside>
        )}

        <main className="reports-content">{children}</main>
      </div>
    </div>
  );
};

export default ReportsLayout;
