import api from "./api";
export type ProductType = "MEN" | "WOMEN" | "KIDS" | "UNISEX";

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  stock: number;
  images: string[];
  type: ProductType;
  categoryId: string;
  category: {
    id: string;
    name: string;
  };
}

export interface ProductsResponse {
  products: Product[];
  meta: {
    totalItems: number;
    itemCount: number;
    itemsPerPage: number;
    totalPages: number;
    currentPage: number;
  };
}

export const productsApi = {
  findAll: async (
    search?: string,
    type?: string,
  ): Promise<ProductsResponse> => {
    const res = await api.get("/products", {
      params: { search, type: type === "ALL" ? undefined : type },
    });
    return res.data;
  },

  findOne: async (id: string): Promise<Product> => {
    const res = await api.get(`/products/${id}`);
    return res.data;
  },
};
