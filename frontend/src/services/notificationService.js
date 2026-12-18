import { orderApi } from "@/services/api";
export const notificationService = {
  getAll: async (customerId) => (await orderApi.get("/notifications", { params: { customerId } })).data,
  markRead: async (id) => (await orderApi.patch(`/notifications/${id}/read`)).data,
};
