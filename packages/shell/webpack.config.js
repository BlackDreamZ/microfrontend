// packages/shell/webpack.config.js

/**
 * Webpack-конфигурация для приложения-хоста (shell).
 *
 * Задачи:
 * 1. Поднять React-приложение на локальном порту (по умолчанию 5000).
 * 2. Включить Webpack Module Federation в роли host.
 * 3. НЕ описывать удалённые модули в конфиге (remotes = {}), потому что
 *    мы загружаем remoteEntry.js в рантайме через утилиту из @mf/shared.
 * 4. Пробросить в браузер переменные окружения, нужные для сборки URL
 *    до dashboard (REMOTE_DASHBOARD_URL / PORT_DASHBOARD).
 */

const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;
const webpack = require("webpack");
const deps = require("./package.json").dependencies;

// Подгружаем .env из корня монорепозитория.
// Это нужно, чтобы shell знал, на каком порту крутится dashboard
// и/или где лежит его CDN-версия.
require("dotenv").config({
  path: path.resolve(__dirname, "../../.env"),
});

const MODE = process.env.NODE_ENV || "development";

module.exports = {
  /**
   * Режим сборки: development / production.
   * Можно оставить через NODE_ENV.
   */
  mode: MODE,

  /**
   * Точка входа в приложение.
   * Обычно выносят в bootstrap.tsx, чтобы в будущем было проще
   * разделить инициализацию и рендер.
   */
  entry: path.resolve(__dirname, "src", "bootstrap.tsx"),

  /**
   * Параметры вывода.
   * publicPath: "/" — важно, чтобы роутинг (react-router) работал по вложенным URL.
   */
  output: {
    publicPath: "/",
    uniqueName: "shell", // имя сборки в рамках MF
    clean: false, // в деве не чистим, чтобы было быстрее
  },

  /**
   * Локальный dev-сервер.
   * По умолчанию слушаем порт 5000, но можно переопределить через .env (PORT_SHELL).
   */
  devServer: {
    port: Number(process.env.PORT_SHELL || 5000),
    open: true,
    hot: true,
    // не показывать огромную красную плашку поверх UI
    client: { overlay: false },
    // отдаём статику из public/
    static: {
      directory: path.resolve(__dirname, "public"),
      publicPath: "/",
      watch: true,
    },
    // чтобы при обновлении страницы по адресу /some/path/index
    // нас не встречал 404, а отдавался index.html
    historyApiFallback: {
      index: "/index.html",
      disableDotRule: true,
    },
    // разрешаем кросс-доменные запросы — удобно при разработке
    headers: { "Access-Control-Allow-Origin": "*" },
  },

  /**
   * Как резолвятся модули.
   * alias на @mf/shared — чтобы в деве тянуть исходники общего пакета.
   */
  resolve: {
    extensions: [".tsx", ".ts", ".js"],
    alias: {
      "@mf/shared": path.resolve(__dirname, "../shared/src"),
      "@": path.resolve(__dirname, "src"),
    },
  },

  /**
   * Загрузчики для TS и CSS.
   */
  module: {
    rules: [
      {
        test: /\.tsx?$/,
        loader: "ts-loader",
        exclude: /node_modules/,
        options: {
          // типы мы проверяем отдельной командой в монорепо,
          // здесь только быстрая транспиляция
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
    /**
     * Включаем Webpack Module Federation в режиме host.
     *
     * ВАЖНО:
     * - remotes: {} — потому что мы НЕ хардкодим удалённые модули здесь.
     *   Мы будем загружать remoteEntry.js динамически в рантайме (из @mf/shared/utils/runtimeFederation.ts).
     * - shared: ... — перечисляем библиотеки, которые должны быть едиными
     *   между shell и удалёнными микрофронтами.
     */
    new ModuleFederationPlugin({
      name: "shell",
      filename: "remoteEntry.js",
      remotes: {}, // не описываем здесь dashboard — он грузится рантаймом
      exposes: {},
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
         * Общий пакет из монорепозитория.
         * Ставим requiredVersion: false, потому что это локальный пакет,
         * и мы не хотим, чтобы MF пытался матчить его по semver.
         */
        "@mf/shared": {
          singleton: true,
          eager: true,
          requiredVersion: false,
        },
      },
    }),

    /**
     * Прокидываем в фронт переменные окружения, которые нужны
     * для построения URL до dashboard:
     *
     * - REMOTE_DASHBOARD_URL — если в проде dashboard лежит на CDN
     *   (например, https://cdn.my-company.com/dashboard)
     * - PORT_DASHBOARD — если мы работаем локально и dashboard поднят на 5001
     */
    new webpack.DefinePlugin({
      "process.env.NODE_ENV": JSON.stringify(MODE),
      "process.env.REMOTE_DASHBOARD_URL": JSON.stringify(
        process.env.REMOTE_DASHBOARD_URL || "",
      ),
      "process.env.PORT_DASHBOARD": JSON.stringify(
        process.env.PORT_DASHBOARD || "5001",
      ),
    }),

    /**
     * Генерим index.html и автоматически подключаем туда все бандлы.
     */
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, "public", "index.html"),
    }),
  ],
};
