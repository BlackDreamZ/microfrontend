import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useGlobalSelector } from "@mf/shared";
import type { UserRole } from "@mf/shared";
import { canUserAccessRoute } from "@/routes/accessRules";

interface ProtectedRouteProps {
  children: JSX.Element;
}

/**
 * Роут, который:
 * 1) проверяет, что пользователь авторизован;
 * 2) проверяет, что у него есть доступ к запрошенному пути согласно rules;
 * 3) если что-то не так — уводит либо на /login, либо на /.
 *
 * Используется для всех приватных маршрутов shell.
 */
const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const location = useLocation();

  const authState = useGlobalSelector((state) => state.auth);

  // 1. если не авторизован — на форму входа
  if (!authState.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // 2. собираем итоговый набор ролей
  //    сначала берём из user.roles, если они есть;
  //    если вдруг user пустой, но в состоянии есть roles — используем их.
  const effectiveRoles: UserRole[] =
          (authState.user && Array.isArray(authState.user.roles) && authState.user.roles.length > 0
           ? authState.user.roles
           : authState.roles) || [];

  // 3. проверяем доступ к текущему пути
  const isAllowed = canUserAccessRoute(location.pathname, effectiveRoles);

  if (!isAllowed) {
    // здесь можно сделать отдельную страницу "403"
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
