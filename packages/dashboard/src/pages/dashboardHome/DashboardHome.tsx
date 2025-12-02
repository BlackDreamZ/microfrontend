import React, { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import {
  useGlobalSelector,
  GlobalState,
  useRoles,
  UserRole,
} from "@mf/shared";
import { useModulesStatus } from "../../context/ModulesStatusContext";
import { REMOTE_MODULES } from "../../utils/remoteModulesRegistry";
import "./DashboardHome.css";

/**
 * Человекочитаемые названия ролей для отображения в карточке пользователя.
 */
const ROLE_LABELS: Record<string, string> = {
  super_admin: "Super Admin",
  analytics_admin: "Аналитика (админ)",
  analytics_user: "Аналитика (пользователь)",
  reports_admin: "Отчёты (админ)",
  reports_user: "Отчёты (пользователь)",
};

type CoreModuleCard = {
  type: "core";
  name: string;
  description: string;
  owner: string;
  customers: string[];
  version: string;
  lastUpdate: string;
  path: string;
};

type FederatedModuleCard = {
  type: "federated";
  name: string;
  description: string;
  owner: string;
  customers: string[];
  version: string;
  lastUpdate: string;
  path: string;
};

type ModuleCard = CoreModuleCard | FederatedModuleCard;

/**
 * Локальная проверка доступа к федеративному модулю.
 * Используем тип UserRole и хелперы из useRoles.
 */
function canUserOpenModule(
  moduleName: string,
  hasRole: (role: UserRole) => boolean,
  hasAnyRole: (roles: UserRole[]) => boolean,
): boolean {
  // супер-админ может всё
  if (hasRole("super_admin")) {
    return true;
  }

  switch (moduleName) {
    case "Analytics":
      return hasAnyRole(["analytics_admin", "analytics_user"]);
    case "Reports":
      return hasAnyRole(["reports_admin", "reports_user"]);
    default:
      // неизвестные модули по умолчанию скрываем
      return false;
  }
}

const DashboardHome: React.FC = () => {
  const user = useGlobalSelector((state: GlobalState) => state.auth.user);
  const authRoles = useGlobalSelector(
    (state: GlobalState) => state.auth.roles,
  );
  const { hasRole, hasAnyRole, currentRoles } = useRoles();
  const navigate = useNavigate();
  const { getStatus } = useModulesStatus();

  /**
   * Базовые (встроенные) модули — они всегда «доступны».
   */
  const coreModules: CoreModuleCard[] = useMemo(
    () => [
      {
        type: "core",
        name: "Dashboard",
        description: "Главная панель управления и сводка состояния системы.",
        owner: "Команда платформы",
        customers: ["Администраторы", "Аналитики"],
        version: "1.0.0",
        lastUpdate: "сегодня",
        path: "/",
      },
      {
        type: "core",
        name: "Shell",
        description: "Контейнер-приложение, маршрутизация и окружение.",
        owner: "Команда платформы",
        customers: ["Администраторы", "Разработчики"],
        version: "1.0.0",
        lastUpdate: "сегодня",
        path: "/",
      },
    ],
    [],
  );

  /**
   * Описания для всех федеративных модулей из реестра.
   */
  const federatedModules: FederatedModuleCard[] = useMemo(() => {
    return REMOTE_MODULES.map((remote) => {
      const cleanPath = remote.routePath.replace("/*", "");

      let description = "Федеративный модуль";
      let owner = "N/A";
      let customers: string[] = ["N/A"];
      let version = "—";
      let lastUpdate = "—";

      switch (remote.moduleName) {
        case "Analytics":
          description = "Модуль аналитики и метрик, визуализация данных.";
          owner = "Отдел аналитики";
          customers = ["Аналитики", "Product-менеджеры"];
          version = "1.2.0";
          lastUpdate = "2 дня назад";
          break;
        case "Reports":
          description = "Генерация бизнес-отчётов и экспорт данных.";
          owner = "Отдел отчётности";
          customers = ["Финансы", "Менеджмент"];
          version = "2.3.1";
          lastUpdate = "неделю назад";
          break;
        default:
          break;
      }

      return {
        type: "federated",
        name: remote.moduleName,
        description,
        owner,
        customers,
        version,
        lastUpdate,
        path: cleanPath,
      };
    });
  }, []);

  /**
   * Рендер одной карточки модуля.
   */
  const renderModuleCard = (module: ModuleCard, index: number) => {
    const isCoreModule = module.type === "core";
    const moduleStatus = isCoreModule ? "available" : getStatus(module.name);
    const userHasAccess = isCoreModule
                          ? true
                          : canUserOpenModule(module.name, hasRole, hasAnyRole);

    const isClickable =
            isCoreModule || (userHasAccess && moduleStatus === "available");

    const handleNavigate = () => {
      if (!isClickable) return;
      navigate(module.path);
    };

    const renderStatusBadge = () => {
      if (isCoreModule) {
        return <span className="status-badge core">Системный</span>;
      }

      if (!userHasAccess) {
        return <span className="status-badge unavailable">Нет доступа</span>;
      }

      switch (moduleStatus) {
        case "available":
          return <span className="status-badge available">Доступен</span>;
        case "loading":
          return <span className="status-badge loading">Загрузка</span>;
        case "unavailable":
        default:
          return <span className="status-badge unavailable">Недоступен</span>;
      }
    };

    return (
      <div
        key={`${module.type}-${module.name}-${index}`}
        className={`module-card ${isCoreModule ? "core-module" : ""} ${
          !isClickable ? "disabled" : ""
        }`}
        style={{ animationDelay: `${index * 0.1}s` }}
      >
        <div className="module-header">
          <h3>
            {module.name}
            {isCoreModule && <span className="core-badge">CORE</span>}
          </h3>
          {renderStatusBadge()}
        </div>

        <p className="module-description">{module.description}</p>

        <div className="module-details">
          <div className="module-detail">
            <span className="detail-label">Владелец:</span>
            <span className="detail-value">{module.owner}</span>
          </div>
          <div className="module-detail">
            <span className="detail-label">Пользователи:</span>
            <span className="detail-value">{module.customers.join(", ")}</span>
          </div>
          <div className="module-detail">
            <span className="detail-label">Версия:</span>
            <span className="detail-value">{module.version}</span>
          </div>
          <div className="module-detail">
            <span className="detail-label">Обновлён:</span>
            <span className="detail-value">{module.lastUpdate}</span>
          </div>
        </div>

        {!isCoreModule && (
          <div className="module-actions">
            <button
              className={`btn-primary ${!isClickable ? "disabled" : ""}`}
              onClick={handleNavigate}
              disabled={!isClickable}
            >
              {userHasAccess
               ? moduleStatus === "available"
                 ? "Перейти"
                 : "Недоступно"
               : "Нет доступа"}
            </button>
          </div>
        )}

        {!isCoreModule &&
         moduleStatus === "unavailable" &&
         userHasAccess && (
           <div className="core-module-notice">Модуль временно недоступен</div>
         )}

        {!isCoreModule && !userHasAccess && (
          <div className="core-module-notice">
            Доступ к модулю ограничен вашими ролями
          </div>
        )}
      </div>
    );
  };

  // Статистика по модулям
  const totalModules = coreModules.length + federatedModules.length;
  const activeFederated = federatedModules.filter(
    (module) => getStatus(module.name) === "available",
  ).length;

  const uniqueCustomersCount = useMemo(() => {
    const allCustomers = [...coreModules, ...federatedModules].flatMap(
      (module) => module.customers,
    );
    return new Set(allCustomers).size;
  }, [coreModules, federatedModules]);

  // Роли для отображения в карточке пользователя
  const displayedRoles =
          (user && Array.isArray(user.roles) && user.roles.length > 0
           ? user.roles
           : authRoles) || currentRoles || [];

  return (
    <div className="dashboard-home">
      <div className="welcome-section">
        <div className="welcome-card">
          <h1>Добро пожаловать{user ? `, ${user.name}` : ""}!</h1>
          <p>Выберите раздел в меню слева, чтобы начать работу с системой.</p>

          {user && (
            <div className="user-info-card">
              <h3>Информация о пользователе</h3>
              <div className="user-details-grid">
                <div className="user-detail">
                  <span className="detail-label">Имя:</span>
                  <span className="detail-value">{user.name}</span>
                </div>
                <div className="user-detail">
                  <span className="detail-label">Email:</span>
                  <span className="detail-value">{user.email}</span>
                </div>
                <div className="user-detail">
                  <span className="detail-label">Роли:</span>
                  <span className="detail-value role-badge-list">
                    {displayedRoles.length > 0
                     ? displayedRoles.map((role) => (
                        <span key={role} className="role-badge">
                            {ROLE_LABELS[role] ?? role}
                          </span>
                      ))
                     : "—"}
                  </span>
                </div>
                <div className="user-detail">
                  <span className="detail-label">Статус:</span>
                  <span className="detail-value status-active">Активен</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="modules-section">
        <div className="section-header">
          <h2>Базовые модули</h2>
          <p>Основные системные модули, обеспечивающие работу платформы</p>
        </div>
        <div className="modules-grid">
          {coreModules.map((module, index) => renderModuleCard(module, index))}
        </div>
      </div>

      <div className="modules-section">
        <div className="section-header">
          <h2>Функциональные модули</h2>
          <p>Динамически загружаемые модули с бизнес-логикой</p>
        </div>
        <div className="modules-grid">
          {federatedModules.map((module, index) =>
            renderModuleCard(module, index),
          )}
        </div>
      </div>

      <div className="stats-section">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">📊</div>
            <div className="stat-content">
              <div className="stat-number">{totalModules}</div>
              <div className="stat-label">Всего модулей</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔧</div>
            <div className="stat-content">
              <div className="stat-number">{coreModules.length}</div>
              <div className="stat-label">Базовых</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">✅</div>
            <div className="stat-content">
              <div className="stat-number">{activeFederated}</div>
              <div className="stat-label">Активных модулей</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👥</div>
            <div className="stat-content">
              <div className="stat-number">{uniqueCustomersCount}</div>
              <div className="stat-label">Групп пользователей</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
