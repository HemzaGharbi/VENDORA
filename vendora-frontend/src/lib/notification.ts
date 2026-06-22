import api from "./api";

export interface Notification {
  id: string;
  message: string;
  orderId: string | null;
  isRead: boolean;
  createdAt: string;
}

export const notificationApi = {
  findAll: async (): Promise<Notification[]> => {
    const res = await api.get("/notifications");
    return res.data;
  },

  getUnreadCount: async (): Promise<{ count: number }> => {
    const res = await api.get("/notifications/unread-count");
    return res.data;
  },

  markAsRead: async (id: string) => {
    const res = await api.patch(`/notifications/${id}/read`);
    return res.data;
  },

  markAllAsRead: async () => {
    const res = await api.patch("/notifications/read-all");
    return res.data;
  },
};
