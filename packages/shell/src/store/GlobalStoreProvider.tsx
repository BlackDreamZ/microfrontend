import React from "react";
import { Provider } from "react-redux";
import { store } from "./globalStore";

/**
 * Оборачивает приложение в Redux Provider.
 *
 * Публикация стора в window.__GLOBAL_STORE__ происходит в globalStore.ts,
 * поэтому здесь это делать не нужно — достаточно просто отдать store в React.
 */
export const GlobalStoreProvider: React.FC<{ children: React.ReactNode }> = ({
                                                                               children,
                                                                             }) => {
  return <Provider store={store}>{children}</Provider>;
};
