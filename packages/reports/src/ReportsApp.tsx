import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { Provider } from "react-redux";

import { reportsStore } from "./store/reportsStore";
import { ReportsLayout } from "./layout/ReportsLayout";

import { ReportsHomePage } from "./pages/home";
import { ReportsPageOne } from "./pages/page-one";
import { ReportsPageTwo } from "./pages/page-two";
import { ReportsPageThree } from "./pages/page-three";
import { ReportsCrashDemo } from "./pages/crash-demo";

import { ErrorBoundary, logger } from "@mf/shared";
import "./styles/reportsBase.css";

/**
 * Корневой компонент модуля отчётности.
 * - даёт свой локальный Redux-стор (reportsStore)
 * - оборачивает всё в ErrorBoundary, чтобы падение конкретной страницы отчётов
 *   не ложило весь dashboard
 * - внутри layout уже рисуются сайдбар/хедер для отчётов
 */
export const ReportsApp: React.FC = () => {
  const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
    logger.error("ErrorBoundary в ReportsApp поймал ошибку", {
      ошибка: error.message,
      стек: error.stack,
      компонентСтек: errorInfo.componentStack,
    });
  };

  return (
    <ErrorBoundary moduleName="Reports" onError={handleError} resetOnRetry>
      <Provider store={reportsStore}>
        <ReportsLayout>
          <Routes>
            <Route path="/" element={<ReportsHomePage />} />
            <Route path="/page-one" element={<ReportsPageOne />} />
            <Route path="/page-two" element={<ReportsPageTwo />} />
            <Route path="/page-three" element={<ReportsPageThree />} />
            <Route path="/crash-demo" element={<ReportsCrashDemo />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ReportsLayout>
      </Provider>
    </ErrorBoundary>
  );
};

export default ReportsApp;
