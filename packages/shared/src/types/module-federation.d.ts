import type { ComponentType } from "react";

/**
 * Декларации модулей, которые приходят из Module Federation.
 * Эти строки соответствуют remoteName/exposedModule в конфиге Webpack MF.
 */

declare module "dashboard/DashboardApp" {
  const DashboardApp: ComponentType;
  export default DashboardApp;
}

declare module "analytics/AnalyticsApp" {
  const AnalyticsApp: ComponentType;
  export default AnalyticsApp;
}

declare module "reports/ReportsApp" {
  const ReportsApp: ComponentType;
  export default ReportsApp;
}
