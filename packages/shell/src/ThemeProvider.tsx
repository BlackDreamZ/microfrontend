// packages/shell/src/ThemeProvider.tsx

import React, { useEffect } from "react";
import { useGlobalSelector } from "@mf/shared";

/**
 * Провайдер темы для shell.
 *
 * Задача:
 * - взять текущую тему из глобального стора (state.app.theme),
 * - проставить её в атрибут <html data-theme="...">,
 * - дальше все компоненты и микрофронты могут опираться на CSS-переменные,
 *   завязанные на [data-theme].
 *
 * ВАЖНО: предполагается, что shell положил общий стор в window
 * и подключил reducer `app` из @mf/shared.
 */
const ThemeProvider: React.FC<{ children: React.ReactNode }> = ( { children } ) => {
  // берём тему из глобального стора; если стора ещё нет — вернётся "light" из fallback-а
  const theme = useGlobalSelector( ( state ) => state.app.theme );

  useEffect( () => {
    document.documentElement.setAttribute( "data-theme", theme );
  }, [ theme ] );

  return <>{children}</>;
};

export default ThemeProvider;
