import React from "react";
import { createRoot } from "react-dom/client";
import { AnalyticsApp } from "./AnalyticsApp";

// Стендэлон-режим: когда analytics запускается сам по себе через webpack-dev-server
// (в проде этот же компонент отдаётся через Module Federation как ./AnalyticsApp)
const rootElement = document.getElementById("root");

if (rootElement) {
  const root = createRoot(rootElement);
  root.render(<AnalyticsApp />);
} else {
  // на всякий случай — чтобы в консоли было понятно, что не нашли корневой контейнер
  // (например, если модуль смонтировали не как standalone)
  // eslint-disable-next-line no-console
  console.warn("[analytics] Корневой элемент #root не найден — ничего не смонтировано");
}
