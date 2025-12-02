//“⚠️ ВАЖНО: этот файл используется ТОЛЬКО при локальном старте dashboard через webpack-dev-server. При загрузке через Module Federation (из shell) используется export из DashboardApp.tsx.”
import React from "react";
import { createRoot } from "react-dom/client";
import DashboardApp from "./DashboardApp";
import { setupDashboardErrorHandling } from "./utils/errorHandler";

// Настраиваем обработку ошибок
setupDashboardErrorHandling();

const container = document.getElementById( "root" );
if ( container ) {
  createRoot( container ).render( <DashboardApp/> );
}