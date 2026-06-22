export type AdminUser = { id: string; email: string; nickname: string; isAdmin: boolean };
export type MeResponse = { user: AdminUser };

export type AdminReport = {
  id: string;
  reporterId: string;
  targetType: string;
  targetId: string;
  reason: string;
  description?: string | null;
  status: string;
  createdAt: string;
};

export type AuditLog = {
  id: string;
  adminId: string;
  action: string;
  targetType: string;
  targetId: string;
  reason: string;
  createdAt: string;
};
