import React, { Component, ErrorInfo, ReactNode } from "react";
import { logger } from "@mf/shared";
import "./ShellErrorBoundary.css";

interface ShellErrorBoundaryProps {
  children: ReactNode;
  /**
   * Необязательное имя модуля/оболочки — попадёт в логи.
   */
  moduleName?: string;
}

interface ShellErrorBoundaryState {
  hasError: boolean;
  error?: Error;
}

/**
 * Определяет, относится ли ошибка к динамической/федеративной загрузке.
 * Такие ошибки мы не хотим показывать как “критические ошибки shell”,
 * потому что их уже обработает компонент-загрузчик.
 */
function isModuleFederationLoadError(error: Error): boolean {
  const message = error.message || "";
  return (
    message.includes("chunk") ||
    message.includes("Loading script failed") ||
    message.includes("container") ||
    error.name === "ChunkLoadError"
  );
}

class ShellErrorBoundary extends Component<
  ShellErrorBoundaryProps,
  ShellErrorBoundaryState
> {
  state: ShellErrorBoundaryState = {
    hasError: false,
    error: undefined,
  };

  static getDerivedStateFromError(error: Error): ShellErrorBoundaryState {
    // ошибки загрузки remote/чанков НЕ считаем критическими для shell
    if (isModuleFederationLoadError(error)) {
      // просто залогируем и продолжим работу
      logger.warn("ShellErrorBoundary: ошибка загрузки удалённого модуля", {
        message: error.message,
      });
      return { hasError: false };
    }

    // всё остальное — реальная ошибка рендера в оболочке
    logger.error("ShellErrorBoundary: критическая ошибка рендера", error);
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // сюда попадут только те ошибки, которые мы решили считать критическими
    logger.error(`ShellErrorBoundary: компонент упал`, {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
      module: this.props.moduleName ?? "shell",
    });
  }

  private handleReload = () => {
    this.setState({ hasError: false, error: undefined });
    window.location.reload();
  };

  render() {
    const { hasError, error } = this.state;

    if (hasError) {
      return (
        <div className="shell-error">
          <div className="shell-error-content">
            <h2>Критическая ошибка Shell</h2>
            <p>Произошла ошибка в основном приложении.</p>

            {error && (
              <details className="error-details">
                <summary>Подробности ошибки</summary>
                <pre>{error.message}</pre>
              </details>
            )}

            <div className="shell-error-actions">
              <button type="button" onClick={this.handleReload}>
                Перезагрузить страницу
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ShellErrorBoundary;
