import React from "react";
import { useSelector } from "react-redux";
import type { AnalyticsRootState } from "../../store/analyticsStore";
import { useGlobalSelector, type GlobalState } from "@mf/shared";
import "./styles.css";

/**
 * Главная страница модуля Analytics.
 *
 * Тут мы специально показываем:
 * 1. что модуль видит глобального пользователя и его роли (через @mf/shared),
 * 2. что у модуля есть свой локальный Redux-стор (counter, items),
 * 3. и что оба стора можно показывать на одной странице.
 */
export const AnalyticsHomePage: React.FC = () => {
  // 1) глобальные данные из shell-а
  const globalUser = useGlobalSelector((state: GlobalState) => state.auth.user);
  const globalRoles = useGlobalSelector((state: GlobalState) => state.auth.roles);

  // 2) локальные данные из стора analytics
  const localCounterValue = useSelector(
    (state: AnalyticsRootState) => state.analyticsData.counter,
  );
  const localItemsCount = useSelector(
    (state: AnalyticsRootState) => state.analyticsData.items.length,
  );

  // выбираем, что показать — роли из user или roles из auth
  const displayedRoles =
          (globalUser && Array.isArray(globalUser.roles) && globalUser.roles.length > 0
           ? globalUser.roles
           : globalRoles) || [];

  return (
    <section className="analytics-card analytics-home">
      <header className="analytics-card-header">
        <h2 className="analytics-card-title">Главная — модуль Analytics</h2>
        <p className="analytics-card-subtitle">
          Глобальный пользователь + локальные данные модуля
        </p>
      </header>

      <div className="analytics-home-grid">
        {/* блок с ролями из глобального стора */}
        <div className="analytics-stat">
          <div className="analytics-stat-label">Роли (глобальный стор)</div>
          <div className="analytics-roles-wrapper">
            {displayedRoles.length > 0 ? (
              displayedRoles.map((role) => (
                <span key={role} className="analytics-role-badge">
                  {role}
                </span>
              ))
            ) : (
               <span className="analytics-roles-empty">нет ролей</span>
             )}
          </div>
        </div>

        {/* локальный счётчик */}
        <div className="analytics-stat">
          <div className="analytics-stat-label">Счётчик (локальный стор)</div>
          <div className="analytics-stat-value">{localCounterValue}</div>
        </div>

        {/* количество локальных элементов */}
        <div className="analytics-stat">
          <div className="analytics-stat-label">
            Элементов в списке (локальный стор)
          </div>
          <div className="analytics-stat-value">{localItemsCount}</div>
        </div>
      </div>

      <p className="analytics-help-text">
        Перейдите на другие страницы в меню выше, чтобы посмотреть формы,
        списки и загрузку данных в рамках этого микрофронтенда.
      </p>
    </section>
  );
};
