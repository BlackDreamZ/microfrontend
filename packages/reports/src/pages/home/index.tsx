import React from "react";
import { useGlobalSelector, GlobalState } from "@mf/shared";
import { useReportsSelector } from "@/store/hooks";
import "./styles.css";

/**
 * Главная страница модуля Reports:
 * - показывает, кто залогинен (через глобальный стор shell/shared)
 * - какие у пользователя роли
 * - и что сейчас лежит в локальном сторе отчётов (счётчик и количество отчётов)
 */
export const ReportsHomePage: React.FC = () => {
  // глобальные данные — то, что положил shell
  const globalUser = useGlobalSelector((state: GlobalState) => state.auth.user);
  const globalRoles = useGlobalSelector((state: GlobalState) => state.auth.roles);

  // локальные данные — то, что лежит в сторе модуля reports
  const localCounterValue = useReportsSelector(
    (state) => state.reportsData.counter,
  );
  const localItemsCount = useReportsSelector(
    (state) => state.reportsData.items.length,
  );

  // выбираем, откуда брать роли — сначала из user.roles, если они там есть,
  // иначе из отдельного поля auth.roles
  const displayedRoles =
          (globalUser &&
           Array.isArray(globalUser.roles) &&
           globalUser.roles.length > 0
           ? globalUser.roles
           : globalRoles) || [];

  return (
    <section className="reports-card reports-home">
      <header className="reports-card-header">
        <h2 className="reports-card-title">Главная — модуль Reports</h2>
        <p className="reports-card-subtitle">
          Роли из глобального стора и локальное состояние модуля отчётов
        </p>
      </header>

      <div className="reports-grid">
        {/* Роли из глобального стора */}
        <div className="reports-stat">
          <div className="reports-stat-label">Роли (глобальный стор)</div>
          <div className="reports-roles-wrapper">
            {displayedRoles.length > 0 ? (
              displayedRoles.map((role) => (
                <span key={role} className="reports-role-badge">
                  {role}
                </span>
              ))
            ) : (
               <span className="reports-roles-empty">нет ролей</span>
             )}
          </div>
        </div>

        {/* Локальный счётчик отчётов */}
        <div className="reports-stat">
          <div className="reports-stat-label">Счётчик (локальный стор)</div>
          <div className="reports-stat-value">{localCounterValue}</div>
        </div>

        {/* Количество локальных элементов/отчётов */}
        <div className="reports-stat">
          <div className="reports-stat-label">
            Отчётов в списке (локальный стор)
          </div>
          <div className="reports-stat-value">{localItemsCount}</div>
        </div>
      </div>

      <p className="reports-help-text">
        Перейдите в другие пункты меню слева, чтобы посмотреть работу локального
        стора модуля отчётов.
      </p>
    </section>
  );
};
