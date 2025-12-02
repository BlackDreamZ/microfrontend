import React, { useCallback, useEffect, useRef, useState } from "react";
import { DashboardStatus } from "../DashboardStatus/DashboardStatus";
import { loadRemoteComponent, addCacheBust } from "@mf/shared";
import { DASHBOARD_EXPOSED, DASHBOARD_SCOPE, getDashboardRemoteEntryUrl } from "../../utils/remoteConfig";

interface DashboardLoaderProps {
  onDashboardLoaded: (Component: React.ComponentType) => void;
  onLogout?: () => void;
}

export const DashboardLoader: React.FC<DashboardLoaderProps> = ({ onDashboardLoaded, onLogout }) => {
  const [status, setStatus] = useState<"loading" | "error">("loading");
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [isRetrying, setIsRetrying] = useState<boolean>(false);
  const isMountedRef = useRef(true);

  const loadDashboard = useCallback(async (withCacheBust = false) => {
    try {
      setStatus("loading");
      setMessage(undefined);

      const baseUrl = getDashboardRemoteEntryUrl();
      const remoteEntryUrl = withCacheBust ? addCacheBust(baseUrl) : baseUrl;

      const mod = await loadRemoteComponent<{ default?: React.ComponentType }>({
        scope: DASHBOARD_SCOPE,
        exposedModule: DASHBOARD_EXPOSED,
        remoteEntryUrl,
      });

      const Component = (mod && mod.default) ? mod.default : (mod as unknown as React.ComponentType);
      if (typeof Component !== "function") throw new Error("Удалённый модуль не экспортирует React-компонент по умолчанию.");

      if (!isMountedRef.current) return;
      onDashboardLoaded(Component);
    } catch (error: any) {
      if (!isMountedRef.current) return;
      setStatus("error");
      setMessage(error?.message || "Не удалось загрузить приложение");
    } finally {
      if (isMountedRef.current) setIsRetrying(false);
    }
  }, [onDashboardLoaded]);

  useEffect(() => {
    isMountedRef.current = true;
    // Первая загрузка — обычным URL (без mfcb)
    loadDashboard(false);
    return () => { isMountedRef.current = false; };
  }, [loadDashboard]);

  const handleRetry = () => {
    setIsRetrying(true);
    // Ручной retry — сразу с cache-bust, чтобы не было «двойного» запроса
    loadDashboard(true);
  };

  return (
    <DashboardStatus
      status={status}
      message={message}
      onRetry={status === "error" ? handleRetry : undefined}
      onLogout={onLogout}
      isRetrying={isRetrying}
    />
  );
};
