/**
 * Параметры загрузки удалённого модуля через Webpack Module Federation.
 */
export type LoadRemoteOptions = {
  /**
   * Имя удалённого контейнера (scope), заданное в конфигурации Module Federation.
   */
  scope: string;

  /**
   * Имя экспортируемого модуля внутри контейнера (например, "./App").
   */
  exposedModule: string;

  /**
   * Полный URL до файла remoteEntry.js.
   */
  remoteEntryUrl: string;
};

/**
 * Значение таймаута по умолчанию, мс.
 * При желании можно переопределить через DefinePlugin → process.env.REMOTE_LOAD_TIMEOUT_MS.
 */
const DEFAULT_REMOTE_LOAD_TIMEOUT_MS = 15000;

/**
 * Реестр промисов загрузки remoteEntry по имени scope.
 * Нужен, чтобы несколько параллельных вызовов не грузили один и тот же remote.
 */
const remoteLoadPromises = new Map<string, Promise<void>>();

/**
 * Реестр промисов инициализации контейнера по имени scope.
 * Нужен, чтобы не вызывать container.init(...) больше одного раза.
 */
const containerInitPromises = new Map<string, Promise<void>>();

/**
 * Глобальная переменная, которую добавляет Webpack для работы share scopes.
 * Объявляем, чтобы TypeScript её “знал”.
 */
declare const __webpack_share_scopes__: Record<string, Record<string, unknown>> | undefined;

/**
 * Возвращает CSP nonce, если он задан в документе или в window.
 */
function getCspNonce(): string {
  if (typeof document === "undefined") {
    return "";
  }

  const metaElement = document.querySelector('meta[name="csp-nonce"]') as HTMLMetaElement | null;
  if (metaElement?.content) {
    return metaElement.content;
  }

  const windowWithNonce = window as unknown as { __CSP_NONCE__?: string };
  return windowWithNonce.__CSP_NONCE__ ?? "";
}

/**
 * Проверяет, что URL подходит для загрузки remoteEntry.js.
 * Разрешаем только http/https и путь, заканчивающийся на "remoteEntry.js".
 */
function isAllowedRemoteUrl(urlString: string): boolean {
  try {
    const parsedUrl = new URL(urlString);
    const isHttp = parsedUrl.protocol === "http:" || parsedUrl.protocol === "https:";
    const isRemoteEntry = parsedUrl.pathname.endsWith("remoteEntry.js");
    return isHttp && isRemoteEntry;
  } catch {
    return false;
  }
}

/**
 * Добавляет к URL параметр cache-busting: mfcb=<timestamp>.
 * Нужен для повторных попыток загрузки, чтобы обойти кеш.
 */
export function addCacheBust(urlString: string): string {
  try {
    const urlObject = new URL(urlString);
    urlObject.searchParams.set("mfcb", String(Date.now()));
    return urlObject.toString();
  } catch {
    const delimiter = urlString.includes("?") ? "&" : "?";
    return `${urlString}${delimiter}mfcb=${Date.now()}`;
  }
}

/**
 * Возвращает уже созданный контейнер Module Federation из window.
 */
function getExistingContainer(scope: string): unknown | undefined {
  if (typeof window === "undefined") {
    return undefined;
  }
  const windowObject = window as unknown as Record<string, unknown>;
  return windowObject[scope];
}

/**
 * Ищет в DOM уже вставленный ранее <script> для данного scope.
 */
function findRemoteScriptElement(scope: string): HTMLScriptElement | null {
  if (typeof document === "undefined") {
    return null;
  }
  return document.querySelector(
    `script[data-mf-remote-scope="${scope}"]`
  ) as HTMLScriptElement | null;
}

/**
 * Удаляет из DOM <script> для данного scope, если он там есть.
 */
function removeRemoteScriptElement(scope: string): void {
  const scriptElement = findRemoteScriptElement(scope);
  if (scriptElement) {
    scriptElement.remove();
  }
}

/**
 * Возвращает промис, который выполнится, когда script загрузится или упадёт.
 */
function waitForScript(scriptElement: HTMLScriptElement): Promise<void> {
  return new Promise<void>((resolve, reject) => {
    const handleLoad = () => {
      cleanup();
      resolve();
    };
    const handleError = () => {
      cleanup();
      reject(new Error(`Ошибка загрузки скрипта: ${scriptElement.src}`));
    };
    const cleanup = () => {
      scriptElement.removeEventListener("load", handleLoad);
      scriptElement.removeEventListener("error", handleError);
    };
    scriptElement.addEventListener("load", handleLoad);
    scriptElement.addEventListener("error", handleError);
  });
}

/**
 * Вставляет <script> в документ и ждёт его загрузку. При превышении таймаута скрипт удаляется.
 */
async function injectScriptWithTimeout(
  urlString: string,
  scope: string,
  cspNonce: string | undefined,
  timeoutMs: number,
): Promise<void> {
  if (typeof document === "undefined") {
    throw new Error("Невозможно загрузить remoteEntry: среда не поддерживает document.");
  }

  const scriptElement = document.createElement("script");
  scriptElement.src = urlString;
  scriptElement.async = true;
  scriptElement.type = "text/javascript";
  scriptElement.dataset.mfRemoteScope = scope;
  scriptElement.dataset.mfState = "loading";

  if (cspNonce) {
    scriptElement.setAttribute("nonce", cspNonce);
  }

  const timeoutIdentifier = window.setTimeout(() => {
    scriptElement.dataset.mfState = "timeout";
    scriptElement.remove();
  }, timeoutMs);

  document.head.appendChild(scriptElement);

  try {
    await waitForScript(scriptElement);
    window.clearTimeout(timeoutIdentifier);
    scriptElement.dataset.mfState = "loaded";
  } catch (error) {
    window.clearTimeout(timeoutIdentifier);
    scriptElement.dataset.mfState = "error";
    scriptElement.remove();
    throw error;
  }
}

/**
 * Гарантирует, что remoteEntry.js для данного scope загружен.
 * Использует общий Map, чтобы не грузить одинаковый remote несколько раз.
 * Умеет удалять "залипший" скрипт и делать вторую попытку с cache-bust.
 */
async function ensureRemoteEntryLoaded(
  remoteEntryUrl: string,
  scope: string,
  timeoutMs: number,
): Promise<void> {
  const existingContainer = getExistingContainer(scope);
  if (existingContainer) {
    return;
  }

  if (!isAllowedRemoteUrl(remoteEntryUrl)) {
    throw new Error(`Некорректный URL remoteEntry: ${remoteEntryUrl}`);
  }

  const existingLoadPromise = remoteLoadPromises.get(scope);
  if (existingLoadPromise) {
    await existingLoadPromise;
    const containerAfterWait = getExistingContainer(scope);
    if (!containerAfterWait) {
      throw new Error(`Remote контейнер "${scope}" не появился после существующей загрузки.`);
    }
    return;
  }

  const cspNonce = getCspNonce();
  const remoteEntryUrlHasCacheBust = remoteEntryUrl.includes("mfcb=");

  const loadPromise = (async () => {
    const domScriptElement = findRemoteScriptElement(scope);
    if (
      domScriptElement &&
      (domScriptElement.dataset.mfState === "error" || domScriptElement.dataset.mfState === "timeout")
    ) {
      domScriptElement.remove();
    }

    try {
      await injectScriptWithTimeout(remoteEntryUrl, scope, cspNonce || undefined, timeoutMs);
    } catch (initialError) {
      if (remoteEntryUrlHasCacheBust) {
        throw initialError;
      }
      const remoteEntryUrlWithCacheBust = addCacheBust(remoteEntryUrl);
      await injectScriptWithTimeout(remoteEntryUrlWithCacheBust, scope, cspNonce || undefined, timeoutMs);
    }

    const containerAfterLoad = getExistingContainer(scope);
    if (!containerAfterLoad) {
      throw new Error(`Remote контейнер "${scope}" не найден после загрузки ${remoteEntryUrl}.`);
    }
  })().finally(() => {
    const containerAfterLoad = getExistingContainer(scope);
    if (!containerAfterLoad) {
      remoteLoadPromises.delete(scope);
      removeRemoteScriptElement(scope);
    }
  });

  remoteLoadPromises.set(scope, loadPromise);

  await loadPromise;
}

/**
 * Инициализирует контейнер Module Federation, если он ещё не инициализирован.
 * init(...) вызывается не более одного раза на scope.
 */
async function ensureContainerInitialized(scope: string): Promise<void> {
  const container = getExistingContainer(scope) as {
    init?: (shared: unknown) => Promise<void> | void;
  } | undefined;

  if (!container) {
    throw new Error(`Невозможно инициализировать контейнер: "${scope}" не найден.`);
  }

  const existingInitPromise = containerInitPromises.get(scope);
  if (existingInitPromise) {
    await existingInitPromise;
    return;
  }

  const initPromise = (async () => {
    if (typeof container.init === "function") {
      const shareScopes =
              typeof __webpack_share_scopes__ !== "undefined" ? __webpack_share_scopes__ : undefined;
      const sharedScope = shareScopes?.default ?? shareScopes ?? {};
      await container.init(sharedScope);
    }
  })().catch((error) => {
    containerInitPromises.delete(scope);
    throw error;
  });

  containerInitPromises.set(scope, initPromise);

  await initPromise;
}

/**
 * Загружает удалённый модуль из контейнера Module Federation.
 * Используется и в shell, и в dashboard.
 */
export async function loadRemoteComponent<T = unknown>(options: LoadRemoteOptions): Promise<T> {
  const { scope, exposedModule, remoteEntryUrl } = options;

  const timeoutMs =
          typeof process !== "undefined" &&
          typeof process.env !== "undefined" &&
          typeof process.env.REMOTE_LOAD_TIMEOUT_MS !== "undefined"
          ? Number(process.env.REMOTE_LOAD_TIMEOUT_MS)
          : DEFAULT_REMOTE_LOAD_TIMEOUT_MS;

  await ensureRemoteEntryLoaded(remoteEntryUrl, scope, timeoutMs);
  await ensureContainerInitialized(scope);

  const container = getExistingContainer(scope) as {
    get: (request: string) => Promise<() => T> | (() => T);
  } | undefined;

  if (!container) {
    throw new Error(`Контейнер "${scope}" недоступен после загрузки и инициализации.`);
  }

  const factoryOrPromise = container.get(exposedModule);
  const factory = typeof factoryOrPromise === "function" ? factoryOrPromise : await factoryOrPromise;

  return factory();
}
