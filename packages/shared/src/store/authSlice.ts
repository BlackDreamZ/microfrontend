import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { AuthState, User, UserRole } from "../types/global-store";
import { logger } from "../utils/logger";

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  roles: [],
};

/**
 * Хелпер: безопасно извлекает роли из сущности пользователя.
 * Если ролей нет или это не массив — вернём пустой список.
 */
function extractRolesFromUser(user: User): UserRole[] {
  if (Array.isArray(user.roles)) {
    return user.roles as UserRole[];
  }
  return [];
}

export const authSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    /**
     * Устанавливает текущего пользователя и помечает состояние как авторизованное.
     * Роли берём из пользователя и дублируем в корень auth, чтобы их было проще читать в UI.
     */
    setUser(state, action: PayloadAction<User>) {
      const incomingUser = action.payload;

      state.user = incomingUser;
      state.isAuthenticated = true;
      state.roles = extractRolesFromUser(incomingUser);

      logger.info("Пользователь авторизован", {
        email: incomingUser.email,
        roles: state.roles,
      });
    },

    /**
     * Полностью очищает авторизационное состояние.
     */
    logout(state) {
      state.user = null;
      state.isAuthenticated = false;
      state.roles = [];
      logger.info("Пользователь вышел из системы");
    },

    /**
     * Обновляет роли пользователя.
     * Обновляем и дубль в state.roles, и сам объект пользователя, если он есть.
     */
    setRoles(state, action: PayloadAction<UserRole[]>) {
      state.roles = action.payload;
      if (state.user) {
        state.user.roles = action.payload;
      }
      logger.info("Роли пользователя обновлены", {
        roles: action.payload,
      });
    },
  },
});

export const authReducer = authSlice.reducer;
export const authActions = authSlice.actions;
