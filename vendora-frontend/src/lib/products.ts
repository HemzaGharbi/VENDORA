import api from "./api";
export type ProductType = "MEN" | "WOMEN" | "KIDS" | "UNISEX";

export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  stock: number;
}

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
  vendorId?: string;
  variants: ProductVariant[];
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

export const variantApi = {
  findAll: async (productId: string): Promise<ProductVariant[]> => {
    const res = await api.get(`/products/${productId}/variants`);
    return res.data;
  },

  create: async (
    productId: string,
    data: { size: string; color: string; stock: number },
  ) => {
    const res = await api.post(`/products/${productId}/variants`, data);
    return res.data;
  },

  getVendorProducts: async (vendorId: string): Promise<Product[]> => {
    const res = await api.get(`/products/vendor/${vendorId}`);
    return res.data;
  },

  replaceAll: async (
    productId: string,
    variants: { size: string; color: string; stock: number }[],
  ) => {
    const res = await api.put(`/products/${productId}/variants/replace`, {
      variants,
    });
    return res.data;
  },

  update: async (
    productId: string,
    variantId: string,
    data: { size: string; color: string; stock: number },
  ) => {
    const res = await api.patch(
      `/products/${productId}/variants/${variantId}`,
      data,
    );
    return res.data;
  },

  remove: async (productId: string, variantId: string) => {
    const res = await api.delete(
      `/products/${productId}/variants/${variantId}`,
    );
    return res.data;
  },
};
