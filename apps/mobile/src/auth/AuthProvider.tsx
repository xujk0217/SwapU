import { router } from "expo-router";
import { createContext, type PropsWithChildren, useContext, useEffect, useMemo, useState } from "react";
import { apiClient, type AuthUser, type LoginInput, type RegisterInput, type VerifyEmailInput } from "../api/client";
import { clearSessionTokens, getRefreshToken, setAccessToken, setRefreshToken } from "./session";

type AuthStatus = "loading" | "authenticated" | "anonymous";

type AuthContextValue = {
  status: AuthStatus;
  user: AuthUser | null;
  login(input: LoginInput): Promise<void>;
  register(input: RegisterInput): Promise<AuthUser>;
  verifyEmail(input: VerifyEmailInput): Promise<AuthUser>;
  logout(): Promise<void>;
  refreshSession(): Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: PropsWithChildren) {
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [user, setUser] = useState<AuthUser | null>(null);

  async function applySession(session: { accessToken: string; refreshToken: string; user: AuthUser }) {
    setAccessToken(session.accessToken);
    await setRefreshToken(session.refreshToken);
    setUser(session.user);
    setStatus("authenticated");
  }

  async function refreshSession() {
    const refreshToken = await getRefreshToken();
    if (!refreshToken) {
      setStatus("anonymous");
      return;
    }

    try {
      await applySession(await apiClient.refresh(refreshToken));
    } catch {
      await clearSessionTokens();
      setUser(null);
      setStatus("anonymous");
    }
  }

  useEffect(() => {
    void refreshSession();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      user,
      async login(input) {
        await applySession(await apiClient.login(input));
        router.replace("/(app)");
      },
      async register(input) {
        const response = await apiClient.register(input);
        return response.user;
      },
      async verifyEmail(input) {
        const response = await apiClient.verifyEmail(input);
        setUser(response.user);
        return response.user;
      },
      async logout() {
        const refreshToken = await getRefreshToken();
        setUser(null);
        setStatus("anonymous");
        await clearSessionTokens();
        if (refreshToken) {
          try {
            await apiClient.logout(refreshToken);
          } catch (error) {
            console.warn("Mobile logout request failed", error);
          }
        }
        router.replace("/");
      },
      refreshSession
    }),
    [status, user]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return context;
}
