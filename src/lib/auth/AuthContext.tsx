"use client";

/**
 * Состояние авторизации.
 * Токен живёт в localStorage (ключ skfp.token) — этого достаточно для SPA-логики курса;
 * при появлении httpOnly-куки на бэкенде достаточно заменить два места: чтение и сохранение.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { getCurrentUser, login as loginRequest, register as registerRequest } from "@/lib/api";
import type { Credentials, SignupPayload, User } from "@/lib/api";

const TOKEN_KEY = "skfp.token";

type AuthState = {
  token: string | null;
  user: User | null;
  /** true, пока идёт первичная проверка сохранённого токена. */
  isLoading: boolean;
  error: string | null;
  /** Возвращает выданный токен — нужен, чтобы сразу продолжить действие после входа. */
  login: (credentials: Credentials) => Promise<string>;
  register: (payload: SignupPayload) => Promise<string>;
  logout: () => void;
  /**
   * Перечитать профиль — нужно после добавления/удаления курса.
   * Токен можно передать явно: сразу после входа состояние контекста ещё старое,
   * и замыкание обработчика держит `token = null`.
   */
  refreshUser: (tokenOverride?: string) => Promise<void>;
};

const AuthContext = createContext<AuthState | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadUser = useCallback(async (nextToken: string) => {
    const profile = await getCurrentUser(nextToken);
    setUser(profile);
  }, []);

  useEffect(() => {
    let cancelled = false;

    /**
     * Восстановление сессии вынесено в async-функцию: сначала ждём микротаск,
     * поэтому состояние меняется уже вне синхронного тела эффекта
     * (иначе получаем каскадные рендеры, на которые ругается react-hooks).
     */
    const restoreSession = async () => {
      await Promise.resolve();
      if (cancelled) return;

      const stored = window.localStorage.getItem(TOKEN_KEY);
      if (!stored) {
        setIsLoading(false);
        return;
      }

      setToken(stored);
      try {
        const profile = await getCurrentUser(stored);
        if (!cancelled) setUser(profile);
      } catch {
        // Токен просрочен или отозван — чистим, чтобы не зацикливать запросы.
        if (!cancelled) {
          window.localStorage.removeItem(TOKEN_KEY);
          setToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    void restoreSession();

    return () => {
      cancelled = true;
    };
  }, []);

  const persist = useCallback(
    async (nextToken: string) => {
      window.localStorage.setItem(TOKEN_KEY, nextToken);
      setToken(nextToken);
      await loadUser(nextToken);
    },
    [loadUser],
  );

  const login = useCallback(
    async (credentials: Credentials) => {
      setError(null);
      const response = await loginRequest(credentials);
      await persist(response.token);
      return response.token;
    },
    [persist],
  );

  const register = useCallback(
    async (payload: SignupPayload) => {
      setError(null);
      const response = await registerRequest(payload);
      await persist(response.token);
      return response.token;
    },
    [persist],
  );

  const logout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    setToken(null);
    setUser(null);
  }, []);

  const refreshUser = useCallback(
    async (tokenOverride?: string) => {
      const activeToken = tokenOverride ?? token;
      if (!activeToken) return;
      await loadUser(activeToken);
    },
    [loadUser, token],
  );

  const value = useMemo<AuthState>(
    () => ({
      token,
      user,
      isLoading,
      error,
      login,
      register,
      logout,
      refreshUser,
    }),
    [token, user, isLoading, error, login, register, logout, refreshUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth должен использоваться внутри AuthProvider");
  }
  return context;
}

/**
 * Мягкий вариант useAuth для декоративных элементов (например, строки навигации):
 * вне AuthProvider возвращает null вместо исключения — так компонент можно
 * рендерить в изолированных тестах и в статичных экранах.
 */
export function useOptionalAuth(): AuthState | null {
  return useContext(AuthContext);
}
