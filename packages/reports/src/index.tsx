// Стендэлон-вход для модуля Reports.
// Нужен, когда мы запускаем модуль отдельно (`npm start` в packages/reports).
// Когда dashboard грузит нас как remote через Module Federation — этот файл не участвует.

import React from "react";
import { createRoot } from "react-dom/client";
import ReportsApp from "./ReportsApp";

// В dev удобно явно упасть, если забыли <div id="root">
const container = document.getElementById("root");
if (!container) {
  // в проде dashboard нас вообще не дергает через index.tsx, так что это ок для дев-режима
  throw new Error("Не найден корневой элемент #root для модуля Reports");
}

const root = createRoot(container);
root.render(<ReportsApp />);
