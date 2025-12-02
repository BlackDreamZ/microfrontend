const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;
const webpack = require("webpack");

// Берём зависимости, чтобы указать их в shared (react, react-dom и т.д.)
const deps = require("./package.json").dependencies;

// Подтягиваем общее .env из корня монорепы, чтобы analytics знал свои порты
// и мог собираться одинаково с другими пакетами.
require("dotenv").config({
  path: path.resolve(__dirname, "../../.env"),
});

// Понимаем, прод это или дев — дальше будем использовать ниже
const isProduction = (process.env.NODE_ENV || "development") === "production";

module.exports = {
  mode: process.env.NODE_ENV || "development",
  // Точка входа в приложение, когда analytics работает как отдельное SPA
  entry: path.resolve(__dirname, "src", "index.tsx"),

  output: {
    // "auto" — чтобы webpack сам корректно вычислял publicPath для remoteEntry.js
    publicPath: "auto",
    // Имя нашего Module Federation-контейнера. Должно быть уникальным.
    uniqueName: "analytics",
    // При сборке чистим dist
    clean: true,
    // Куда складывать прод-сборку
    path: path.resolve(__dirname, "dist"),

    // В проде — с хешами, чтобы работало кэширование и обновление
    filename: isProduction ? "[name].[contenthash].js" : "[name].js",
    chunkFilename: isProduction ? "[id].[contenthash].js" : "[id].js",
  },

  devServer: {
    port: Number(process.env.PORT_ANALYTICS || 5002),
    open: false,
    hot: true,
    historyApiFallback: true,
    // Раздаём remoteEntry.js с CORS, чтобы dashboard мог его забрать
    headers: { "Access-Control-Allow-Origin": "*" },
    client: { overlay: false },
  },

  // В деве — быстрые sourcemap’ы, в проде — нормальные
  devtool: isProduction ? "source-map" : "eval-cheap-module-source-map",

  resolve: {
    extensions: [".tsx", ".ts", ".jsx", ".js", ".json"],
    alias: {
      "@": path.resolve(__dirname, "src"),
      // на общий пакет из монорепы
      "@mf/shared": path.resolve(__dirname, "../shared/src"),
    },
  },

  module: {
    rules: [
      {
        test: /\.tsx?$/,
        loader: "ts-loader",
        exclude: /node_modules/,
        options: { transpileOnly: true },
      },
      {
        test: /\.css$/i,
        use: ["style-loader", "css-loader"],
      },
    ],
  },

  plugins: [
    new ModuleFederationPlugin({
      // Имя remote-контейнера
      name: "analytics",

      // По этому имени dashboard будет забирать модуль:
      // analytics/AnalyticsApp
      filename: "remoteEntry.js",

      // Экспортируем ровно один React-компонент — корень аналитики
      exposes: {
        "./AnalyticsApp": "./src/AnalyticsApp.tsx",
      },

      // ВАЖНО: здесь НЕ объявляем remotes,
      // потому что analytics — это "leaf"-микрофронт и сам никого не тянет.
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
        // Общий пакет — тоже singleton, версию не фиксируем,
        // потому что он локальный и живёт в монорепе.
        "@mf/shared": {
          singleton: true,
          eager: true,
          requiredVersion: false,
        },
      },
    }),

    // Чтобы в браузерном коде было доступно process.env.NODE_ENV
    new webpack.DefinePlugin({
      "process.env.NODE_ENV": JSON.stringify(
        process.env.NODE_ENV || "development",
      ),
    }),

    // HTML-шаблон для standalone-режима (когда разворачиваем analytics сам по себе)
    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, "public", "index.html"),
    }),
  ],
};
