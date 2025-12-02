import React from "react";
import { incrementCounter } from "@/store/slices/reportsDataSlice";
import { useReportsDispatch, useReportsSelector } from "@/store/hooks";
import { logger } from "@mf/shared";
import "./styles.css";

/**
 * Страница 1 — простой пример работы с локальным стором модуля Reports:
 * показываем текущее значение счётчика и даём кнопку "увеличить".
 */
export const ReportsPageOne: React.FC = () => {
  const reportsDispatch = useReportsDispatch();
  const counterValue = useReportsSelector(
    (state) => state.reportsData.counter,
  );

  const handleIncrement = () => {
    reportsDispatch(incrementCounter());
    logger.info("Счётчик отчётов увеличен через UI", {
      новоеЗначение: counterValue + 1,
    });
  };

  return (
    <section className="reports-card reports-page-one">
      <header className="reports-card-header">
        <h2 className="reports-card-title">Страница 1 — счётчик</h2>
        <p className="reports-card-subtitle">
          Пример изменения локального стора отчётов
        </p>
      </header>

      <div className="reports-page-one-row">
        <div className="reports-page-one-counter">
          <div className="reports-page-one-label">Значение счётчика</div>
          <div className="reports-page-one-value">{counterValue}</div>
        </div>

        <div className="reports-page-one-actions">
          <button
            className="reports-button"
            onClick={handleIncrement}
            aria-label="Увеличить значение счётчика"
          >
            Увеличить
          </button>
        </div>
      </div>
    </section>
  );
};
