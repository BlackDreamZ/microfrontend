import React from "react";
import { useDispatch, useSelector } from "react-redux";
import type {
  AnalyticsDispatch,
  AnalyticsRootState,
} from "../../store/analyticsStore";
import { incrementCounter } from "../../store/slices/analyticsDataSlice";
import { logger } from "@mf/shared";
import "./styles.css";

/**
 * Страница с самым простым сценарием:
 * локальный Redux-стор модуля Analytics → инкремент счётчика.
 * Нужна, чтобы показать изолированную бизнес-логику модуля.
 */
export const AnalyticsPageOne: React.FC = () => {
  // диспатч именно локального стора analytics
  const analyticsDispatch = useDispatch<AnalyticsDispatch>();

  // читаем локальное значение
  const counterValue = useSelector(
    (state: AnalyticsRootState) => state.analyticsData.counter,
  );

  const handleIncrement = () => {
    analyticsDispatch(incrementCounter());
    // логируем уже «следующее» значение, чтобы было понятно в логах
    logger.info("Страница Analytics / page-one: счётчик увеличен", {
      новоеЗначение: counterValue + 1,
    });
  };

  return (
    <section className="analytics-card analytics-page">
      <header className="analytics-card-header">
        <h2 className="analytics-card-title">Страница 1 — счётчик</h2>
        <p className="analytics-card-subtitle">
          Пример работы с локальным Redux-стором модуля
        </p>
      </header>

      <div className="page-one-row">
        <div className="page-one-counter">
          <div className="page-one-label">Значение счётчика</div>
          <div className="page-one-value">{counterValue}</div>
        </div>

        <div className="page-one-actions">
          <button
            type="button"
            className="analytics-button"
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
