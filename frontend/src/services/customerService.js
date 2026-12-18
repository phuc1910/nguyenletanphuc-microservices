import { customerApi } from "@/services/api";
export const customerService = {
  getAll: async () => (await customerApi.get("/customers")).data,
  getPage: async (params) => (await customerApi.get("/customers/page", { params })).data,
  getById: async (id) => (await customerApi.get(`/customers/${id}`)).data,
  create: async (data) => (await customerApi.post("/customers", data)).data,
  update: async (id, data) => (await customerApi.put(`/customers/${id}`, data)).data,
  delete: async (id) => { await customerApi.delete(`/customers/${id}`); },
};
