import React, { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { ReportsDispatch, ReportsRootState } from "../../store/reportsStore";
import { addItem, clearItems } from "../../store/slices/reportsDataSlice";
import { useGlobalDispatch, globalActions } from "@mf/shared";
import { logger } from "@mf/shared";
import "./styles.css";

export const ReportsPageTwo: React.FC = () => {
  const reportsDispatch = useDispatch<ReportsDispatch>();
  const globalDispatch = useGlobalDispatch();
  const items = useSelector((state: ReportsRootState) => state.reportsData.items);
  const [newItemTitle, setNewItemTitle] = useState<string>("");

  const showNotification = (message: string, type: 'info' | 'warning' | 'error' = 'info') => {
    globalDispatch(globalActions.notifications.addMessage({
      id: Date.now().toString(),
      type,
      message,
      timestamp: Date.now(),
    }));
  };

  const handleAddItem = () => {
    if (!newItemTitle.trim()) {
      showNotification("Введите название отчета", "warning");
      return;
    }

    reportsDispatch(addItem({ title: newItemTitle.trim() }));
    showNotification(`Отчет "${newItemTitle.trim()}" добавлен`);
    setNewItemTitle("");
    logger.info("Отчет добавлен через UI", { отчет: newItemTitle.trim() });
  };

  const handleClearItems = () => {
    if (items.length === 0) {
      showNotification("Список отчетов уже пуст", "info");
      return;
    }

    reportsDispatch(clearItems());
    showNotification("Все отчеты очищены", "info");
    logger.info("Список отчетов очищен через UI", { былоОтчетов: items.length });
  };

  return (
    <section className="reports-card reports-page-two">
      <header className="reports-card-header">
        <h2 className="reports-card-title">Страница 2 — список отчетов</h2>
        <p className="reports-card-subtitle">Добавление и очистка отчетов в локальном сторе</p>
      </header>

      <div className="reports-toolbar">
        <input
          className="reports-input"
          type="text"
          value={newItemTitle}
          onChange={(event) => setNewItemTitle(event.target.value)}
          placeholder="Название отчета"
          aria-label="Название нового отчета"
          onKeyPress={(e) => e.key === 'Enter' && handleAddItem()}
        />
        <button className="reports-button" onClick={handleAddItem}>
          Добавить отчет
        </button>
        <button className="reports-button secondary" onClick={handleClearItems}>
          Очистить все
        </button>
      </div>

      {items.length === 0 ? (
        <div className="reports-empty">
          <div className="reports-empty-title">Список отчетов пуст</div>
          <div className="reports-empty-subtitle">Добавьте первый отчет с помощью формы выше</div>
        </div>
      ) : (
         <ul className="reports-list">
           {items.map((item) => (
             <li key={item.id} className="reports-list-item">
               <span className="reports-list-dot" />
               {item.title}
             </li>
           ))}
         </ul>
       )}
    </section>
  );
};