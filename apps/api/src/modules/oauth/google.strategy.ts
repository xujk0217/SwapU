export interface OAuthProfile {
  provider: "google" | "apple";
  providerUserId: string;
  email: string;
  displayName?: string;
}

export class GoogleStrategy {
  readonly provider = "google" as const;
}
