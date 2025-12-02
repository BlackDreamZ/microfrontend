import React, { useMemo, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useGlobalSelector } from "@mf/shared";

import Header from "./components/Header/Header";
import Sidebar from "./components/Sidebar/Sidebar";
import DashboardHome from "./pages/dashboardHome/DashboardHome";

import {
  ModulesStatusProvider,
  useModulesStatus,
} from "./context/ModulesStatusContext";
import ModuleProbe from "./components/ModuleProbe/ModuleProbe";
import FederatedModule from "./components/FederatedModule/FederatedModule";

import { REMOTE_MODULES } from "./utils/remoteModulesRegistry";
import { logger } from "@mf/shared";
import "./DashboardApp.css";

/**
 * Внутренний компонент “тела” дашборда.
 * Вынесен отдельно, чтобы сверху можно было обернуть в ModulesStatusProvider.
 */
const DashboardBody: React.FC = () => {
  // пользователь и глобальные настройки приложения приходят из shell
  const currentUser = useGlobalSelector((state) => state.auth.user);
  const isSidebarOpen = useGlobalSelector((state) => state.app.sidebarOpen);

  // контекст статусов удалённых модулей (analytics, reports, ...)
  const { resetAll, setStatus } = useModulesStatus();

  /**
   * Логируем сам факт инициализации дашборда.
   * Один раз — при первом монтировании.
   */
  useEffect(() => {
    logger.info("Дашборд инициализирован", {
      userId: currentUser?.id,
      sidebarOpen: isSidebarOpen,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  //Если тебе не нравится такое отключение — можно переписать эффект так, чтобы он был честным и без disable:
  //useEffect(() => {
  //   logger.info("Дашборд инициализирован");
  // }, []);
  //
  // useEffect(() => {
  //   logger.info("Текущее состояние дашборда", {
  //     userId: currentUser?.id,
  //     sidebarOpen: isSidebarOpen,
  //   });
  // }, [currentUser?.id, isSidebarOpen]);
  // Но это уже два эффекта и больше логов. В твоём случае цель была “один лог при монтировании”,
  // поэтому одноразовый // eslint-disable-next-line react-hooks/exhaustive-deps — нормальная практика.


  /**
   * Ключ сессии: если сменился пользователь — нужно сбросить статусы модулей
   * и пересоздать некоторые дочерние компоненты.
   */
  const sessionKey = useMemo(
    () => (currentUser?.id ? String(currentUser.id) : "guest"),
    [currentUser?.id],
  );

  /**
   * При смене пользователя сбрасываем все статусы модулей.
   */
  useEffect(() => {
    resetAll();
    logger.info("Сессия пользователя изменена", { sessionKey });
  }, [sessionKey, resetAll]);

  /**
   * После сброса — сразу инициализируем все модули в состоянии "loading",
   * чтобы Sidebar/шапка могли показать скелетон сразу.
   */
  useEffect(() => {
    REMOTE_MODULES.forEach((descriptor) => {
      setStatus(descriptor.moduleName, "loading");
    });

    logger.info("Статусы модулей проинициализированы", {
      modulesCount: REMOTE_MODULES.length,
    });
  }, [sessionKey, setStatus]);

  return (
    <div className={`dashboard-app ${isSidebarOpen ? "sidebar-open" : ""}`}>
      <Sidebar />

      <div className="dashboard-content-wrapper">
        <Header />

        <main className="dashboard-main">
          {/* Лёгкие “пинги” remoteEntry.js — не рендерят модуль, только обновляют статус */}
          {REMOTE_MODULES.map((descriptor) => (
            <ModuleProbe
              key={`probe-${descriptor.moduleName}-${sessionKey}`}
              moduleName={descriptor.moduleName}
              remoteEntryUrl={descriptor.remoteEntryUrl}
              sessionKey={sessionKey}
            />
          ))}

          <Routes>
            {/* домашняя страница/дашборд */}
            <Route path="/" element={<DashboardHome />} />

            {/* маршруты под удалённые модули */}
            {REMOTE_MODULES.map((descriptor) => (
              <Route
                key={descriptor.moduleName}
                path={descriptor.routePath}
                element={
                  <FederatedModule
                    key={`fmod-${descriptor.moduleName}-${sessionKey}`}
                    moduleName={descriptor.moduleName}
                    scope={descriptor.scope}
                    exposedModule={descriptor.exposedModule}
                    remoteEntryUrl={descriptor.remoteEntryUrl}
                  />
                }
              />
            ))}

            {/* всё остальное — на главную */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
      </div>
    </div>
  );
};

/**
 * Точка входа дашборда как remote-приложения.
 * Оборачиваем всё в провайдер статусов модулей, чтобы и Sidebar, и ModuleProbe,
 * и FederatedModule могли читать/писать доступность конкретных микрофронтов.
 */
const DashboardApp: React.FC = () => (
  <ModulesStatusProvider>
    <DashboardBody />
  </ModulesStatusProvider>
);

export default DashboardApp;
