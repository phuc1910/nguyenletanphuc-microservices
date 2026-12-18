import { orderApi } from "@/services/api";

export const orderService = {
  getBestSellingProducts: async () => (await orderApi.get("/orders/best-selling-products")).data,
  getSummary: async () => (await orderApi.get("/orders/summary")).data,
  getItems: async (id) => (await orderApi.get(`/orders/${id}/items`)).data,
  getPage: async (params) => (await orderApi.get("/orders/page", { params })).data,
  cancel: async (id) => (await orderApi.post(`/orders/${id}/cancel`)).data,
  complete: async (id) => (await orderApi.post(`/orders/${id}/complete`)).data,
  getAll: async () => {
    const response = await orderApi.get("/orders");
    return response.data;
  },
  getById: async (id) => {
    const response = await orderApi.get(`/orders/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await orderApi.post("/orders", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await orderApi.put(`/orders/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    await orderApi.delete(`/orders/${id}`);
  },
};

