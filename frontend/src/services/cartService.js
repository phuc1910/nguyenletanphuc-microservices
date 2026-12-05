import { orderApi } from "@/services/api";

export const cartService = {
  getAll: async () => {
    const response = await orderApi.get("/carts");
    return response.data;
  },
  getById: async (id) => {
    const response = await orderApi.get(`/carts/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await orderApi.post("/carts", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await orderApi.put(`/carts/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    await orderApi.delete(`/carts/${id}`);
  },
};

