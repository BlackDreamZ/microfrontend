import React, { useState } from "react";
import { BrowserRouter, Routes, Route, useNavigate } from "react-router-dom";

import AuthPage from "./pages/auth/AuthPage";
import ProtectedRoute from "./components/Auth/ProtectedRoute";
import ShellErrorBoundary from "./components/ErrorBoundary/ShellErrorBoundary";
import { DashboardLoader } from "./components/DashboardLoader/DashboardLoader";

// общие вещи из shared: уведомления, глобальный dispatch, экшены auth
import { NotificationToast, useGlobalDispatch, globalActions } from "@mf/shared";

/**
 * Обёртка над удалённым дашбордом.
 *
 * Задачи:
 * 1. Попросить DashboardLoader подтянуть remoteEntry.js и сам компонент.
 * 2. Как только компонент загрузился — сохранить его в локальный state и отрендерить.
 * 3. Уметь разлогинивать пользователя (это важно, потому что dashboard — удалённый модуль,
 *    а logout у нас общий и должен быть в shell).
 */
const DashboardWrapper: React.FC = () => {
  const dispatchGlobal = useGlobalDispatch();
  const navigate = useNavigate();
  const [Dashboard, setDashboard] = useState<React.ComponentType | null>(null);

  // глобальный выход из системы
  const handleLogout = () => {
    // чистим auth в общем сторе
    dispatchGlobal(globalActions.auth.logout());
    // отправляем на страницу логина
    navigate("/login");
  };

  // коллбек, который отдаёт нам уже загруженный React-компонент
  const handleDashboardLoaded = (Component: React.ComponentType) => {
    setDashboard(() => Component);
  };

  // если уже загрузили remote и он дал нам компонент — просто рисуем его
  if (Dashboard) {
    return <Dashboard />;
  }

  // иначе показываем экран загрузки/ошибки
  return (
    <DashboardLoader
      onLogout={handleLogout}
      onDashboardLoaded={handleDashboardLoaded}
    />
  );
};

/**
 * Корневое приложение оболочки.
 *
 * Здесь:
 * - роутинг
 * - глобальный ErrorBoundary
 * - подключение глобальных уведомлений
 */
const ShellApp: React.FC = () => (
  <BrowserRouter>
    <ShellErrorBoundary>
      <Routes>
        {/* публичный роут для авторизации */}
        <Route path="/login" element={<AuthPage />} />

        {/* всё остальное — только для авторизованных */}
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <DashboardWrapper />
            </ProtectedRoute>
          }
        />
      </Routes>

      {/* глобальные уведомления из @mf/shared */}
      <NotificationToast />
    </ShellErrorBoundary>
  </BrowserRouter>
);

export default ShellApp;
