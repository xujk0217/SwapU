export type RegisterDto = { email: string; password: string; nickname: string; year?: number; department?: string };
export type VerifyEmailDto = { email: string; code: string };
export type LoginDto = { email: string; password: string };
export type RefreshDto = { refreshToken: string };
export type LogoutDto = { refreshToken: string };
