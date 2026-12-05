import { productApi } from "@/services/api";

export const productImageService = {
  getAll: async () => {
    const response = await productApi.get("/product-images");
    return response.data;
  },
  getById: async (id) => {
    const response = await productApi.get(`/product-images/${id}`);
    return response.data;
  },
  create: async (data) => {
    const response = await productApi.post("/product-images", data);
    return response.data;
  },
  update: async (id, data) => {
    const response = await productApi.put(`/product-images/${id}`, data);
    return response.data;
  },
  delete: async (id) => {
    await productApi.delete(`/product-images/${id}`);
  },
};

