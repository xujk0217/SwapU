import { getAccessToken } from "../auth/session";

export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3001";

export type AuthUser = {
  id: string;
  email: string;
  nickname: string;
  schoolId: string;
  isVerified: boolean;
  isAdmin?: boolean;
  isBlocked?: boolean;
  year?: number | null;
  department?: string | null;
};

export type AuthSession = {
  accessToken: string;
  refreshToken: string;
  user: AuthUser;
};

export type RegisterInput = {
  email: string;
  password: string;
  nickname: string;
  year?: number;
  department?: string;
};

export type VerifyEmailInput = {
  email: string;
  code: string;
};

export type LoginInput = {
  email: string;
  password: string;
};

type RequestOptions = RequestInit & {
  auth?: boolean;
};

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers = new Headers(options.headers);
  const token = options.auth === false ? null : getAccessToken();

  if (token) {
    headers.set("authorization", `Bearer ${token}`);
  }

  if (options.body && !(options.body instanceof FormData) && !headers.has("content-type")) {
    headers.set("content-type", "application/json");
  }

  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  const text = await response.text();
  const payload = text ? JSON.parse(text) : null;

  if (!response.ok) {
    const message = typeof payload?.message === "string" ? payload.message : "API request failed";
    throw new Error(message);
  }

  return payload as T;
}

function jsonBody(value: unknown): string {
  return JSON.stringify(value);
}

export const apiClient = {
  login(input: LoginInput): Promise<AuthSession> {
    return request<AuthSession>("/auth/login", { method: "POST", body: jsonBody(input), auth: false });
  },
  register(input: RegisterInput): Promise<{ user: AuthUser }> {
    return request<{ user: AuthUser }>("/auth/register", { method: "POST", body: jsonBody(input), auth: false });
  },
  verifyEmail(input: VerifyEmailInput): Promise<{ user: AuthUser }> {
    return request<{ user: AuthUser }>("/auth/verify-email", { method: "POST", body: jsonBody(input), auth: false });
  },
  refresh(refreshToken: string): Promise<AuthSession> {
    return request<AuthSession>("/auth/refresh", { method: "POST", body: jsonBody({ refreshToken }), auth: false });
  },
  logout(refreshToken: string): Promise<{ ok: boolean }> {
    return request<{ ok: boolean }>("/auth/logout", { method: "POST", body: jsonBody({ refreshToken }), auth: false });
  },
  me(): Promise<AuthUser> {
    return request<AuthUser>("/auth/me");
  },
  request
};
