export type AuthUser = {
  id: string;
  email: string;
  schoolId: string;
  isVerified: boolean;
  isAdmin: boolean;
  isBlocked: boolean;
};

export type AuthenticatedRequest = Request & { user?: AuthUser };
