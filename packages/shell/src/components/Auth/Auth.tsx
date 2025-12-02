import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  useGlobalDispatch,
  globalActions,
  logger,
  RoleMultiSelect,
} from "@mf/shared";
import type { User, UserRole } from "@mf/shared";
import "./Auth.css";

// доступные роли, которые мы даём выбрать на форме
const AVAILABLE_ROLES: Array<{ value: UserRole; label: string }> = [
  { value: "super_admin", label: "Super Admin" },
  { value: "analytics_admin", label: "Аналитика (админ)" },
  { value: "analytics_user", label: "Аналитика (пользователь)" },
  { value: "reports_admin", label: "Отчёты (админ)" },
  { value: "reports_user", label: "Отчёты (пользователь)" },
];

const Auth: React.FC = () => {
  const navigate = useNavigate();
  const globalDispatch = useGlobalDispatch();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // дефолтно дадим суперправа + пользователя аналитики — удобно в деве
  const [selectedRoles, setSelectedRoles] = useState<UserRole[]>([
    "super_admin",
    "analytics_user",
  ]);

  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // имитация бекенда
  const fakeDelay = () => new Promise((resolve) => setTimeout(resolve, 500));

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    await fakeDelay();

    // простая заглушка авторизации
    if (email === "test@example.com" && password === "123456") {
      const user: User = {
        id: "1",
        name: "Тестовый Пользователь",
        email: "test@example.com",
        roles: selectedRoles,
      };

      // кладём пользователя в общий стор
      globalDispatch(globalActions.auth.setUser(user));

      // уведомление — id и timestamp нам сам слайс допишет
      globalDispatch(
        globalActions.notifications.addMessage({
          type: "info",
          message: `Добро пожаловать, ${user.name}!`,
        }),
      );

      logger.info("Пользователь авторизован", {
        email: user.email,
        roles: user.roles,
      });

      navigate("/");
    } else {
      setErrorMessage("Неверный email или пароль.");
      logger.warn("Неудачная попытка авторизации", { email });
    }

    setIsLoading(false);
  };

  // демо-вход без проверки логина/пароля
  const handleDemoLogin = async () => {
    setIsLoading(true);
    await fakeDelay();

    const user: User = {
      id: "1",
      name: "Тестовый Пользователь",
      email: "test@example.com",
      roles: selectedRoles,
    };

    globalDispatch(globalActions.auth.setUser(user));
    globalDispatch(
      globalActions.notifications.addMessage({
        type: "info",
        message: `Демо-вход. Роли: ${user.roles.join(", ")}`,
      }),
    );

    logger.info("Демо-пользователь авторизовался", {
      roles: selectedRoles,
    });

    navigate("/");
    setIsLoading(false);
  };

  return (
    <div className="auth-container">
      <h2>Авторизация</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label>Электронная почта:</label>
          <input
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="Введите ваш email"
            required
            disabled={isLoading}
          />
        </div>
        <div>
          <label>Пароль:</label>
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Введите ваш пароль"
            required
            disabled={isLoading}
          />
        </div>

        <div className="roles-block">
          <RoleMultiSelect
            label="Роли пользователя:"
            options={AVAILABLE_ROLES}
            value={selectedRoles}
            onChange={(next) => setSelectedRoles(next as UserRole[])}
            disabled={isLoading}
            placeholder="Выберите одну или несколько ролей"
          />
        </div>

        {errorMessage && <p className="auth-error">{errorMessage}</p>}

        <div className="auth-buttons">
          <button type="submit" disabled={isLoading}>
            {isLoading ? "Вход..." : "Войти"}
          </button>
          <button type="button" onClick={handleDemoLogin} disabled={isLoading}>
            {isLoading ? "Загрузка..." : "Войти как демо-пользователь"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Auth;
