const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;
const webpack = require("webpack");
const deps = require("./package.json").dependencies;

// тянем общий .env из корня монорепы
require("dotenv").config({
  path: path.resolve(__dirname, "../../.env"),
});

const isProduction = (process.env.NODE_ENV || "development") === "production";

module.exports = {
  // режим сборки — из env
  mode: process.env.NODE_ENV || "development",

  // точка входа, если модуль запускается сам по себе
  entry: path.resolve(__dirname, "src", "index.tsx"),

  output: {
    publicPath: "auto",       // чтобы remoteEntry.js корректно раздавался
    uniqueName: "reports",    // имя контейнера МФ
    clean: true,
    path: path.resolve(__dirname, "dist"),
    filename: isProduction ? "[name].[contenthash].js" : "[name].js",
    chunkFilename: isProduction ? "[id].[contenthash].js" : "[id].js",
  },

  devServer: {
    // в dashboard мы по умолчанию ждём reports на 5003
    port: Number(process.env.PORT_REPORTS || 5003),
    open: false,
    hot: true,
    client: { overlay: false },
    static: {
      directory: path.resolve(__dirname, "public"),
      publicPath: "/",
      watch: true,
    },
    historyApiFallback: {
      index: "/index.html",
      disableDotRule: true,
    },
    headers: { "Access-Control-Allow-Origin": "*" },
  },

  // быстрые source map в деве, нормальные — в проде
  devtool: isProduction ? "source-map" : "eval-cheap-module-source-map",

  resolve: {
    extensions: [".tsx", ".ts", ".js", ".jsx", ".json"],
    alias: {
      "@": path.resolve(__dirname, "src"),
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
      name: "reports",
      filename: "remoteEntry.js",

      // dashboard будет подключать именно этот exposed
      exposes: {
        "./ReportsApp": "./src/ReportsApp.tsx",
      },

      // НИКОГО не тянем отсюда — это дочерний МФ,
      // его грузит dashboard
      // remotes: {},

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
        // общий пакет из монорепы — тоже singleton,
        // версию не фиксируем
        "@mf/shared": {
          singleton: true,
          eager: true,
          requiredVersion: false,
        },
      },
    }),

    new HtmlWebpackPlugin({
      template: path.resolve(__dirname, "public", "index.html"),
    }),

    // чтобы в браузере был process.env.NODE_ENV
    new webpack.DefinePlugin({
      "process.env.NODE_ENV": JSON.stringify(
        process.env.NODE_ENV || "development",
      ),
    }),
  ],
};
