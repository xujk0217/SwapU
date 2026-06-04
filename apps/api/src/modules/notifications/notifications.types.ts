export const NOTIFICATION_TYPES = ["chat_message", "product_sold", "transaction_complete", "review_received", "report_update", "price_drop"] as const;

export type SwapUNotificationType = (typeof NOTIFICATION_TYPES)[number];

export type CreateNotificationInput = {
  userId: string;
  type: SwapUNotificationType;
  title: string;
  body: string;
  data?: Record<string, unknown> | null;
};

export type RegisterDeviceBody = {
  platform: "ios" | "android";
  token: string;
};
