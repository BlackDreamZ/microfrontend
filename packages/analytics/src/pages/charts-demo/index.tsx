import React from "react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts";
import { logger } from "@mf/shared";
import "./styles.css";

/**
 * Демонстрационные данные для графиков.
 * В реальном модуле аналитики это пришло бы из API / глобального стора /
 * или было бы параметризовано.
 */
const salesData = [
  { month: "Янв", sales: 4000, revenue: 2400, profit: 2400 },
  { month: "Фев", sales: 3000, revenue: 1398, profit: 2210 },
  { month: "Мар", sales: 2000, revenue: 9800, profit: 2290 },
  { month: "Апр", sales: 2780, revenue: 3908, profit: 2000 },
  { month: "Май", sales: 1890, revenue: 4800, profit: 2181 },
  { month: "Июн", sales: 2390, revenue: 3800, profit: 2500 },
];

const pieData = [
  { name: "Desktop", value: 400 },
  { name: "Mobile", value: 300 },
  { name: "Tablet", value: 300 },
];

const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];

/**
 * Типизированный пропс для кастомного Tooltip'а Recharts.
 * Документация Recharts даёт именно такие поля.
 */
interface RechartsTooltipPayloadItem {
  name: string;
  value: number;
  color?: string;
}

interface CustomTooltipProps {
  active?: boolean;
  label?: string;
  payload?: RechartsTooltipPayloadItem[];
}

/**
 * Небольшой аккуратный тултип, чтобы не держать это в JSX ниже.
 */
const CustomTooltip: React.FC<CustomTooltipProps> = ({ active, payload, label }) => {
  if (!active || !payload || payload.length === 0) {
    return null;
  }

  return (
    <div className="custom-tooltip">
      {label && <p className="tooltip-label">{label}</p>}
      {payload.map((entry, index) => (
        <p
          key={entry.name ?? index}
          className="tooltip-item"
          style={entry.color ? { color: entry.color } : undefined}
        >
          {entry.name}: {entry.value}
        </p>
      ))}
    </div>
  );
};

export const AnalyticsChartsDemo: React.FC = () => {
  logger.info("Аналитика: открыта демо-страница с графиками (Recharts)");

  return (
    <section className="analytics-card analytics-charts-demo">
      <header className="analytics-card-header">
        <h2 className="analytics-card-title">Демо: графики с Recharts</h2>
        <p className="analytics-card-subtitle">
          Показ того, что микрофронт может тянуть свои пакеты, не влияя на shell и другие модули.
        </p>
      </header>

      <div className="charts-intro">
        <h3>📦 Установка пакетов в микрофронтенды</h3>
        <p>
          Этот модуль использует <code>recharts</code>, но только внутри <code>@mf/analytics</code>.
          Shell и Dashboard про него не знают и знать не обязаны.
        </p>
        <code className="install-code">cd packages/analytics && npm install recharts</code>
      </div>

      <div className="charts-grid">
        {/* Линейный график */}
        <div className="chart-container">
          <h4>📈 Линейный график (продажи / выручка)</h4>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Line type="monotone" dataKey="sales" stroke="#8884d8" strokeWidth={2} />
              <Line type="monotone" dataKey="revenue" stroke="#82ca9d" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Столбчатая диаграмма */}
        <div className="chart-container">
          <h4>📊 Столбчатая диаграмма (прибыль)</h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Legend />
              <Bar dataKey="profit" fill="#8884d8" />
              <Bar dataKey="revenue" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Круговая диаграмма */}
        <div className="chart-container">
          <h4>🎯 Круговая диаграмма (устройства)</h4>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={pieData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => {
                  const safePercent = typeof percent === "number" ? percent * 100 : 0;
                  return `${name} ${safePercent.toFixed(0)}%`;
                }}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {pieData.map((entry, index) => (
                  <Cell key={`cell-${entry.name}-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>

              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        {/* Area Chart */}
        <div className="chart-container">
          <h4>🌊 Площадной график (динамика)</h4>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip content={<CustomTooltip />} />
              <Area type="monotone" dataKey="sales" stackId="1" stroke="#8884d8" fill="#8884d8" />
              <Area type="monotone" dataKey="revenue" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
              <Area type="monotone" dataKey="profit" stackId="1" stroke="#ffc658" fill="#ffc658" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="charts-info">
        <h3>💡 Что важно про микрофронты:</h3>
        <ul>
          <li>
            <strong>Изоляция зависимостей.</strong> Каждый пакет живёт в своём модуле.
          </li>
          <li>
            <strong>Разные версии.</strong> Analytics может взять одну версию библиотеки визуализации, Reports — другую.
          </li>
          <li>
            <strong>Не засоряем shell.</strong> В контейнер летит только то, что прям нужно.
          </li>
          <li>
            <code>cd packages/analytics && npm install recharts</code> — и готово.
          </li>
        </ul>
      </div>
    </section>
  );
};
