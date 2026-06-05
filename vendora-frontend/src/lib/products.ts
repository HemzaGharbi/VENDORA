import api from "./api";

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  categoryId: string;
  category: {
    id: string;
    name: string;
  };
}

export const productsApi = {
  findAll: async (): Promise<Product[]> => {
    const res = await api.get("/products");
    if (res.data && res.data.products) {
      return res.data.products;
    }
    return [];
  },

  findOne: async (id: string): Promise<Product> => {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },
};
