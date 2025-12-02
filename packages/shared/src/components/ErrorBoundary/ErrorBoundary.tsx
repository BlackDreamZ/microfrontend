import React, { Component, ErrorInfo, ReactNode } from "react";
import { logger } from "../../utils/logger";
import "./ErrorBoundary.css";

interface ErrorBoundaryProps {
  /**
   * Дочерние элементы, которые нужно защитить от ошибок.
   */
  children: ReactNode;
  /**
   * Пользовательский fallback-компонент.
   * Если не передан — будет показан встроенный UI.
   */
  fallback?: ReactNode;
  /**
   * Дополнительный обработчик ошибки.
   * Удобно, если нужно отправить ошибку в Sentry именно из приложения.
   */
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
  /**
   * Имя модуля/микрофронта, в котором произошла ошибка.
   * Используется только для логирования и сообщения пользователю.
   */
  moduleName?: string;
  /**
   * Нужно ли полностью сбрасывать boundary при нажатии “попробовать снова”.
   * По умолчанию — true.
   */
  resetOnRetry?: boolean;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  /**
   * Сколько раз пользователь попытался “попробовать снова”.
   * Можно использовать как защиту от бесконечных ретраев.
   */
  retryCount: number;
}

/**
 * Универсальная ошибка-граница для микрофронтов.
 *
 * Задачи:
 * - перехватить runtime/рендер-ошибку в дочернем дереве;
 * - показать человеку понятный экран;
 * - залогировать ошибку (в т.ч. с moduleName);
 * - дать возможность попробовать снова / перезагрузить / уйти на главную.
 *
 * Встроенный fallback умеет различать “ошибка загрузки remoteEntry / chunk”
 * и обычную ошибку в компонентах.
 */
class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = {
    hasError: false,
    retryCount: 0,
  };

  /**
   * Вызывается React'ом, когда в дочернем дереве произошла ошибка.
   * Здесь мы только переключаемся в состояние “ошибка”.
   */
  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
      // при новой ошибке счётчик попыток начинаем заново
      retryCount: 0,
    };
  }

  /**
   * Здесь уже есть и сам error, и componentStack — логируем детально.
   */
  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    const { moduleName = "Unknown Module", onError } = this.props;

    logger.error(`ErrorBoundary поймал ошибку в модуле "${moduleName}"`, {
      message: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      module: moduleName,
    });

    // сохраним подробности в состояние, а заодно увеличим счётчик
    this.setState((prev) => ({
      error,
      errorInfo,
      retryCount: prev.retryCount + 1,
    }));

    // если приложение хочет ещё что-то сделать с ошибкой — дадим ему
    if (onError) {
      onError(error, errorInfo);
    }
  }

  /**
   * Пользователь нажал “попробовать снова”.
   * По умолчанию полностью сбрасываем состояние ошибки.
   */
  private handleRetry = () => {
    const { resetOnRetry = true, moduleName } = this.props;

    logger.info("Попытка восстановления ErrorBoundary", {
      module: moduleName,
      attempt: this.state.retryCount + 1,
    });

    if (resetOnRetry) {
      this.setState({
        hasError: false,
        error: undefined,
        errorInfo: undefined,
      });
    } else {
      // вариант: просто скрываем экран ошибки
      this.setState({ hasError: false });
    }
  };

  /**
   * Принудительная перезагрузка страницы.
   */
  private handleReload = () => {
    logger.info("Принудительная перезагрузка страницы из ErrorBoundary", {
      module: this.props.moduleName,
    });
    window.location.reload();
  };

  /**
   * Навигация на главную.
   * В простом варианте — редирект на /.
   */
  private handleGoHome = () => {
    logger.info("Навигация на главную из ErrorBoundary", {
      module: this.props.moduleName,
    });
    window.location.href = "/";
  };

  render() {
    const { hasError } = this.state;

    if (hasError) {
      // если пользователь передал свой fallback — рисуем его
      if (this.props.fallback) {
        return this.props.fallback;
      }
      // иначе — наш дефолтный экран
      return this.renderDefaultFallback();
    }

    return this.props.children;
  }

  /**
   * Встроенный UI экрана ошибки.
   * Сюда выносим всю логику “это MF-ошибка или обычная”.
   */
  private renderDefaultFallback() {
    const { moduleName = "этом модуле" } = this.props;
    const { error, errorInfo, retryCount } = this.state;

    const isModuleFederationError =
            error?.message?.includes("remoteEntry.js") ||
            error?.message?.includes("Loading script failed") ||
            error?.message?.includes("chunk");

    const isRenderError =
            errorInfo?.componentStack?.includes("render") ||
            error?.message?.includes("рендер");

    return (
      <div className="error-boundary">
        <div className="error-boundary-content">
          <div className="error-boundary-header">
            <div className="error-icon">🚨</div>
            <h2>
              {isModuleFederationError
               ? "Модуль временно недоступен"
               : isRenderError
                 ? "Ошибка отображения"
                 : "Произошла ошибка"}
            </h2>
          </div>

          <p className="error-boundary-description">
            {isModuleFederationError
             ? `Микрофронтенд "${moduleName}" не загружается. Проверьте подключение и доступность удалённого модуля.`
             : `В ${moduleName} произошла непредвиденная ошибка.`}
          </p>

          {/* Детали ошибки показываем только в development */}
          {process.env.NODE_ENV === "development" && error && (
            <details className="error-details">
              <summary>Детали ошибки (для разработчиков)</summary>
              <div className="error-message">{error.message}</div>
              {error.stack && <pre className="error-stack">{error.stack}</pre>}
              {errorInfo?.componentStack && (
                <details className="component-stack-details">
                  <summary>Стек компонента</summary>
                  <pre className="error-stack">{errorInfo.componentStack}</pre>
                </details>
              )}
            </details>
          )}

          <div className="error-actions">
            <button
              className="error-retry-btn"
              onClick={this.handleRetry}
              disabled={retryCount > 3}
            >
              {retryCount > 3 ? "Слишком много попыток" : "Попробовать снова"}
            </button>

            <button className="error-reload-btn" onClick={this.handleReload}>
              Обновить страницу
            </button>

            <button className="error-home-btn" onClick={this.handleGoHome}>
              На главную
            </button>
          </div>

          <div className="error-help">
            <h4>Возможные действия:</h4>
            <ul>
              {isModuleFederationError && (
                <>
                  <li>Проверьте подключение к интернету</li>
                  <li>Убедитесь, что сервер удалённого модуля запущен</li>
                  <li>Попробуйте очистить кеш браузера</li>
                </>
              )}
              {isRenderError && (
                <>
                  <li>Ошибка в компоненте была перехвачена</li>
                  <li>Попробуйте обновить страницу</li>
                  <li>Сообщите разработчикам об ошибке</li>
                </>
              )}
            </ul>
          </div>

          {retryCount > 0 && (
            <div className="retry-info">
              Попытка восстановления: <strong>{retryCount}</strong>
            </div>
          )}
        </div>
      </div>
    );
  }
}

export default ErrorBoundary;
