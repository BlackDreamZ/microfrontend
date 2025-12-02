import React, { useState } from "react";
import { useReportsDispatch } from "@/store/hooks";
import { useGlobalDispatch, globalActions, logger } from "@mf/shared";
import "./styles.css";

type NotificationKind = "info" | "warning" | "error";

export const ReportsCrashDemo: React.FC = () => {
  const reportsDispatch = useReportsDispatch();
  const globalDispatch = useGlobalDispatch();
  const [isLoading, setIsLoading] = useState(false);
  const [renderCrash, setRenderCrash] = useState(false);

  /**
   * Показываем глобальное уведомление из shared.
   * id и timestamp не передаём — их создаст slice.
   */
  const showNotification = (
    message: string,
    type: NotificationKind = "info",
  ) => {
    globalDispatch(
      globalActions.notifications.addMessage({
        type,
        message,
      }),
    );
  };

  // 1. Простой «синхронный» краш (через setTimeout)
  const handleSyncCrash = () => {
    logger.info("Демо: запуск синхронного краша (через setTimeout)");
    showNotification("Синхронный краш вызван", "warning");

    // это действительно выбросит ошибку в глобальное окно
    setTimeout(() => {
      // не убираю throw — страница же демонстрационная
      throw new Error("💥 Демо: Синхронная ошибка в обработчике события");
    }, 100);
  };

  // 2. Асинхронный краш с промисом (перехватываем сами)
  const handleAsyncCrash = async () => {
    logger.info("Демо: запуск асинхронного краша");
    setIsLoading(true);
    showNotification("Асинхронный краш запущен", "warning");

    try {
      await new Promise((_, reject) =>
        setTimeout(
          () => reject(new Error("💥 Демо: Асинхронная ошибка в Promise")),
          1500,
        ),
      );
    } catch (error) {
      logger.error("Демо: асинхронный краш перехвачен", { ошибка: error });
      showNotification("Асинхронный краш перехвачен и обработан", "info");
    } finally {
      setIsLoading(false);
    }
  };

  // 3. Краш при рендере
  const CrashComponent: React.FC = () => {
    // как только флаг включён — компонент бросает
    throw new Error("💥 Демо: Ошибка во время рендера компонента");
  };

  const handleRenderCrash = () => {
    logger.info("Демо: запуск краша при рендере");
    showNotification("Краш при рендере активирован", "warning");
    setRenderCrash(true);
  };

  // 4. «Краш» в Redux — делаем явный throw внутри куска кода,
  // чтобы показать, что если редьюсер/обработчик упал, мы это логируем.
  const handleReduxCrash = () => {
    logger.info("Демо: запуск «краша» в Redux");
    showNotification("Попытка краша в Redux…", "warning");

    setTimeout(() => {
      try {
        // это обычный диспатч, чтобы показать, что вызывается что-то «редаксоподобное»
        reportsDispatch({ type: "REPORTS/DEMO_ACTION" });
        // и вот тут уже намеренно падаем
        throw new Error("💥 Демо: Искусственная ошибка в Redux обработке");
      } catch (error) {
        logger.error("Демо: Redux ошибка перехвачена", { ошибка: error });
        showNotification("Redux ошибка перехвачена", "error");
      }
    }, 100);
  };

  // 5. Демонстрация временного расхода памяти
  const handleMemoryLeak = () => {
    logger.info("Демо: запуск сценария утечки памяти");
    showNotification("Демо утечки памяти запущено", "warning");

    // просто создаём много массивов — GC потом их подберёт
    const leak: unknown[] = [];
    for (let index = 0; index < 1000; index += 1) {
      leak.push(new Array(1000).fill("💾"));
    }

    showNotification("Временная утечка создана (GC её уберёт)", "info");
  };

  // 6. Имитация сетевой ошибки
  const handleNetworkError = async () => {
    logger.info("Демо: запуск сетевой ошибки");
    setIsLoading(true);
    showNotification("Демо сетевой ошибки запущено", "warning");

    try {
      const response = await fetch(
        "https://jsonplaceholder.typicode.com/invalid-url-12345",
      );

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch (error) {
      logger.error("Демо: сетевая ошибка перехвачена", { ошибка: error });
      showNotification("Сетевая ошибка имитирована и обработана", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // 7. Сброс локальных демо-флагов
  const handleReset = () => {
    logger.info("Демо: сброс всех демо-состояний");
    setRenderCrash(false);
    setIsLoading(false);
    showNotification("Все демо-состояния сброшены", "info");
  };

  return (
    <section className="reports-card reports-crash-demo">
      <header className="reports-card-header">
        <h2 className="reports-card-title">Страница демонстрации крашей</h2>
        <p className="reports-card-subtitle">
          Тестирование обработки ошибок и отказоустойчивости модуля Reports
        </p>
      </header>

      <div className="crash-demo-warning">
        <div className="warning-icon">⚠️</div>
        <div className="warning-content">
          <h3>Внимание! Демонстрационная страница</h3>
          <p>
            Эта страница специально вызывает разные типы ошибок. Некоторые
            действия могут уронить только модуль, некоторые — весь фрейм.
          </p>
        </div>
      </div>

      <div className="crash-demo-grid">
        {/* Синхронный краш */}
        <div className="crash-demo-card">
          <h4>🎯 Синхронный краш</h4>
          <p>Искусственная ошибка через setTimeout</p>
          <button
            className="reports-button danger"
            onClick={handleSyncCrash}
            type="button"
          >
            Вызвать синхронный краш
          </button>
        </div>

        {/* Асинхронный краш */}
        <div className="crash-demo-card">
          <h4>⏳ Асинхронный краш</h4>
          <p>Ошибка в Promise (перехватывается)</p>
          <button
            className="reports-button danger"
            onClick={handleAsyncCrash}
            disabled={isLoading}
            type="button"
          >
            {isLoading ? "Загрузка..." : "Вызвать асинхронный краш"}
          </button>
        </div>

        {/* Краш при рендере */}
        <div className="crash-demo-card">
          <h4>🎨 Краш при рендере</h4>
          <p>Ошибка прямо в React-компоненте</p>
          {!renderCrash ? (
            <button
              className="reports-button danger"
              onClick={handleRenderCrash}
              type="button"
            >
              Вызвать краш рендера
            </button>
          ) : (
             <div className="error-boundary-placeholder">
               {/* тут уже сработает ErrorBoundary из ReportsApp */}
               <CrashComponent />
             </div>
           )}
        </div>

        {/* Redux «краш» */}
        <div className="crash-demo-card">
          <h4>🔄 Redux ошибка</h4>
          <p>Искусственный throw внутри обёртки над dispatch</p>
          <button
            className="reports-button warning"
            onClick={handleReduxCrash}
            type="button"
          >
            Вызвать Redux ошибку
          </button>
        </div>

        {/* Утечка памяти */}
        <div className="crash-demo-card">
          <h4>💾 Демо утечки</h4>
          <p>Создание временного массива, который должен собрать GC</p>
          <button
            className="reports-button warning"
            onClick={handleMemoryLeak}
            type="button"
          >
            Имитировать утечку
          </button>
        </div>

        {/* Сетевая ошибка */}
        <div className="crash-demo-card">
          <h4>🌐 Сетевая ошибка</h4>
          <p>Невалидный запрос с обработкой ошибки</p>
          <button
            className="reports-button warning"
            onClick={handleNetworkError}
            disabled={isLoading}
            type="button"
          >
            {isLoading ? "Запрос..." : "Имитировать сетевую ошибку"}
          </button>
        </div>
      </div>

      <div className="crash-demo-actions">
        <button
          className="reports-button secondary"
          onClick={handleReset}
          type="button"
        >
          🔄 Сбросить все состояния
        </button>

        <div className="demo-info">
          <p>
            💡 <strong>Примечание:</strong> ошибки рендера перехватит
            ErrorBoundary (он в <code>ReportsApp</code>).
          </p>
          <p>📝 Все действия логируются и отправляют уведомления.</p>
        </div>
      </div>
    </section>
  );
};
