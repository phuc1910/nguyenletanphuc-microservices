import { orderApi } from "@/services/api";

export const cartItemService = {
  getAll: async () => {
    const response = await orderApi.get("/cart-items");
    return response.data;
  },
  getById: async (id) => {
    const response = await orderApi.get(`/cart-items/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await orderApi.post("/cart-items", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await orderApi.put(`/cart-items/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    await orderApi.delete(`/cart-items/${id}`);
  },
};

