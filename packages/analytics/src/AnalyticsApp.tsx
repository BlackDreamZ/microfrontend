// packages/analytics/src/AnalyticsApp.tsx

import React from "react";
import { Provider } from "react-redux";
import { Routes, Route, Navigate } from "react-router-dom";
import { ErrorBoundary, logger } from "@mf/shared";

import { analyticsStore } from "./store/analyticsStore";
import { AnalyticsLayout } from "./layout/AnalyticsLayout";

import { AnalyticsHomePage } from "./pages/home";
import { AnalyticsPageOne } from "./pages/page-one";
import { AnalyticsPageTwo } from "./pages/page-two";
import { AnalyticsPageThree } from "./pages/page-three";
import { AnalyticsChartsDemo } from "./pages/charts-demo";

import "./styles/analyticsBase.css";

/**
 * ВАЖНО про роутер:
 * Analytics монтируется ВНУТРЬ dashboard, а dashboard уже обёрнут в <BrowserRouter>.
 * Поэтому здесь мы используем только <Routes> и <Route>, без своего BrowserRouter.
 * Если запускать analytics как standalone (npm run start внутри пакета),
 * то index.tsx уже монтирует <AnalyticsApp/> в корень и там есть BrowserRouter
 * на уровне контейнера (в нашем случае dashboard это даёт).
 */

/**
 * Корневой компонент микрофронта "Analytics".
 * Оборачиваем:
 * - в ErrorBoundary из shared, чтобы не ронять весь dashboard,
 * - в Provider c локальным стором аналитики,
 * - в наш layout.
 */
export const AnalyticsApp: React.FC = () => {
  const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
    logger.error("AnalyticsApp: ErrorBoundary поймал ошибку", {
      ошибка: error.message,
      стек: error.stack,
      компонентСтек: errorInfo.componentStack,
    });
  };

  return (
    <ErrorBoundary
      moduleName="Analytics"
      onError={handleError}
      resetOnRetry={true}
    >
      <Provider store={analyticsStore}>
        <AnalyticsLayout>
          <Routes>
            <Route path="/" element={<AnalyticsHomePage />} />
            <Route path="/page-one" element={<AnalyticsPageOne />} />
            <Route path="/page-two" element={<AnalyticsPageTwo />} />
            <Route path="/page-three" element={<AnalyticsPageThree />} />
            <Route path="/charts-demo" element={<AnalyticsChartsDemo />} />

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnalyticsLayout>
      </Provider>
    </ErrorBoundary>
  );
};

export default AnalyticsApp;
