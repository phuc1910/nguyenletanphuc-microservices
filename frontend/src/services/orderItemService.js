import { orderApi } from "@/services/api";

export const orderItemService = {
  getAll: async () => {
    const response = await orderApi.get("/order-items");
    return response.data;
  },
  getById: async (id) => {
    const response = await orderApi.get(`/order-items/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await orderApi.post("/order-items", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await orderApi.put(`/order-items/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    await orderApi.delete(`/order-items/${id}`);
  },
};

