import { inventoryApi } from "@/services/api";

export const inventoryService = {
  importProducts: async () => (await inventoryApi.post("/inventory/import-products")).data,
  getAll: async () => (await inventoryApi.get("/inventory")).data,
  getById: async (id) => (await inventoryApi.get(`/inventory/${id}`)).data,
  getByProductId: async (id) => (await inventoryApi.get(`/inventory/product/${id}`)).data,
  create: async (data) => (await inventoryApi.post("/inventory", data)).data,
  update: async (id, data) => (await inventoryApi.put(`/inventory/${id}`, data)).data,
  receive: async (id, data) => (await inventoryApi.post(`/inventory/${id}/receipts`, data)).data,
  getMovements: async (id) => (await inventoryApi.get(`/inventory/${id}/movements`)).data,
  delete: async (id) => { await inventoryApi.delete(`/inventory/${id}`); },
};
