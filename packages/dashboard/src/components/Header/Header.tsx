import React from "react";
import {
  useGlobalSelector,
  useGlobalDispatch,
  globalActions,
  GlobalState,
} from "@mf/shared";
import { useNavigate } from "react-router-dom";
import { logger } from "@mf/shared";
import "./Header.css";

/**
 * Доступные значения темы интерфейса.
 * Должны совпадать с теми, что используются в shell (theme.css) и в глобальном сторе.
 */
type SupportedTheme = "light" | "dark" | "contrast";

/**
 * Верхняя панель дашборда.
 * Показывает:
 * - кнопку открытия/закрытия сайдбара;
 * - текущего пользователя;
 * - переключатель темы;
 * - кнопку выхода.
 *
 * Компонент работает с глобальным стором через хуки из @mf/shared,
 * поэтому может использоваться в федеративном модуле без собственного Redux-провайдера.
 */
const Header: React.FC = () => {
  const currentUser = useGlobalSelector(
    (state: GlobalState) => state.auth.user,
  );
  const currentTheme = useGlobalSelector(
    (state: GlobalState) => state.app.theme,
  );
  const isSidebarOpen = useGlobalSelector(
    (state: GlobalState) => state.app.sidebarOpen,
  );

  const dispatchGlobal = useGlobalDispatch();
  const navigate = useNavigate();

  /**
   * Обработка выхода пользователя.
   * Очищаем глобальное состояние auth и отправляем на страницу /login.
   */
  const handleLogout = (): void => {
    logger.info("Пользователь инициировал выход", {
      userId: currentUser?.id,
      email: currentUser?.email,
    });

    dispatchGlobal(globalActions.auth.logout());
    navigate("/login");
  };

  /**
   * Переключение состояния боковой панели.
   * Использует глобальный action из shared.
   */
  const handleToggleSidebar = (): void => {
    const nextState = !isSidebarOpen;

    logger.info("Переключение состояния боковой панели", {
      былоОткрыто: isSidebarOpen,
      сталоОткрыто: nextState,
    });

    dispatchGlobal(globalActions.app.toggleSidebar());
  };

  /**
   * Смена темы пользователем.
   * @param event событие изменения select
   */
  const handleThemeChange = (
    event: React.ChangeEvent<HTMLSelectElement>,
  ): void => {
    const nextTheme = event.target.value as SupportedTheme;

    logger.info("Смена темы интерфейса", {
      выбраннаяТема: nextTheme,
    });

    dispatchGlobal(globalActions.app.setTheme(nextTheme));
  };

  return (
    <header className="dashboard-header">
      <div className="header-left">
        <button
          type="button"
          className="sidebar-toggle"
          onClick={handleToggleSidebar}
          aria-label="Переключить боковую панель"
        >
          ☰
        </button>
        <span className="header-title">Панель управления</span>
      </div>

      <div className="header-right">
        {currentUser ? (
          <>
            <span className="user-info">
              Вы вошли как <strong>{currentUser.name}</strong>
            </span>

            <select
              className="theme-selector"
              value={currentTheme}
              onChange={handleThemeChange}
            >
              <option value="light">Светлая</option>
              <option value="dark">Тёмная</option>
              <option value="contrast">Контрастная</option>
            </select>

            <button
              type="button"
              className="logout-btn"
              onClick={handleLogout}
            >
              Выход
            </button>
          </>
        ) : (
           <span className="not-logged-in">Вы не вошли</span>
         )}
      </div>
    </header>
  );
};

export default Header;
