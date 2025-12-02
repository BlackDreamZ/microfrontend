const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;
const webpack = require("webpack");
const deps = require("./package.json").dependencies;

// подтягиваем .env из корня монорепы
require("dotenv").config({
  path: path.resolve(__dirname, "../../.env"),
});

module.exports = {
  // dev/prod берём из окружения
  mode: process.env.NODE_ENV || "development",

  // точка входа дашборда (само приложение дашборда)
  entry: path.resolve(__dirname, "src", "index.tsx"),

  output: {
    // "auto" — чтобы webpack сам подставлял правильный publicPath
    publicPath: "auto",
    // имя контейнера для MF
    uniqueName: "dashboard",
    // чистим dist при сборке
    clean: true,
  },

  devServer: {
    // по умолчанию 5001 — чтобы совпадало с .env
    port: Number(process.env.PORT_DASHBOARD || 5001),
    open: false,
    hot: true,
    historyApiFallback: true,
    client: { overlay: false },
    // чтобы shell мог забирать remoteEntry.js с другого origin
    headers: { "Access-Control-Allow-Origin": "*" },
  },

  resolve: {
    extensions: [".tsx", ".ts", ".js"],
    alias: {
      // чтобы внутри dashboard можно было писать import ... from "@mf/shared"
      "@mf/shared": path.resolve(__dirname, "../shared/src"),
    },
  },

  module: {
    rules: [
      {
        test: /\.tsx?$/,
        loader: "ts-loader",
        exclude: /node_modules/,
        options: {
          // ускоряем дев-сборку
          transpileOnly: true,
        },
      },
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
    ],
  },

  plugins: [
    new ModuleFederationPlugin({
      // имя контейнера, которым будет пользоваться shell:
      // window["dashboard"]
      name: "dashboard",
      // сам файл, который будет отдавать дев-сервер или CDN
      filename: "remoteEntry.js",

      /**
       * Экспозим главный React-компонент дашборда.
       * В shell это будет запрашиваться как "dashboard/DashboardApp".
       */
      exposes: {
        "./DashboardApp": "./src/DashboardApp.tsx",
      },

      /**
       * ВАЖНО:
       * dashboard сам по себе НЕ объявляет remotes в webpack-конфиге.
       * Он будет подкачивать остальные микрофронты (analytics, reports)
       * уже в рантайме через общий загрузчик из @mf/shared.
       */
      // remotes: {},

      /**
       * Общие зависимости.
       * Все должны быть singleton + eager, чтобы:
       * 1) не получить две версии react
       * 2) чтобы shared-хуки и стор были в одной копии
       */
      shared: {
        react: {
          singleton: true,
          eager: true,
          requiredVersion: deps.react,
        },
        "react-dom": {
          singleton: true,
          eager: true,
          requiredVersion: deps["react-dom"],
        },
        "react-router-dom": {
          singleton: true,
          eager: true,
          requiredVersion: deps["react-router-dom"],
        },
        "react-redux": {
          singleton: true,
          eager: true,
          requiredVersion: deps["react-redux"],
        },
        "@reduxjs/toolkit": {
          singleton: true,
          eager: true,
          requiredVersion: deps["@reduxjs/toolkit"],
        },
        /**
         * Общий пакет с типами/хуками/загрузчиком remote'ов.
         * requiredVersion: false — потому что это локальный пакет из монорепы.
         */
        "@mf/shared": {
          singleton: true,
          eager: true,
          requiredVersion: false,
        },
      },
    }),

    /**
     * Прокидываем нужные переменные окружения в браузерный код.
     * Это позволяет внутри dashboard строить URL для удалённых модулей
     * (например, analytics, reports) не хардкодом, а из ENV.
     */
    new webpack.DefinePlugin({
      "process.env.NODE_ENV": JSON.stringify(
        process.env.NODE_ENV || "development",
      ),

      // PROD базовые URL для remote'ов (без /remoteEntry.js в конце)
      // пример: https://cdn.my-company.com/analytics
      "process.env.REMOTE_ANALYTICS_URL": JSON.stringify(
        process.env.REMOTE_ANALYTICS_URL || "",
      ),
      "process.env.REMOTE_REPORTS_URL": JSON.stringify(
        process.env.REMOTE_REPORTS_URL || "",
      ),

      // DEV порты (локальные дев-серверы remote-ов)
      "process.env.PORT_ANALYTICS": JSON.stringify(
        process.env.PORT_ANALYTICS || "5002",
      ),
      "process.env.PORT_REPORTS": JSON.stringify(
        process.env.PORT_REPORTS || "5003",
      ),
    }),

    // главная HTML-страница (в dev она тоже нужна)
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, "public", "index.html"),
    }),
  ],
};
