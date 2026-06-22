import { apiClient } from "./client";

export type Notification = { id: string; userId: string; type: string; title: string; body: string; data: unknown; isRead: boolean; createdAt: string };
export type NotificationsResponse = { data: Notification[]; nextCursor: string | null; unreadCount: number };

export function listNotifications(limit = 20): Promise<NotificationsResponse> {
  return apiClient.request<NotificationsResponse>(`/notifications?limit=${limit}`);
}

export function markNotificationRead(notificationId: string): Promise<Notification> {
  return apiClient.request<Notification>(`/notifications/${notificationId}/read`, { method: "PATCH" });
}
