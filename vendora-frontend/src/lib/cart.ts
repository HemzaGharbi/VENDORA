import api from "./api";

export const cartApi = {
  getCart: async () => {
    const res = await api.get("/cart");
    return res.data;
  },

  addToCart: async (
    productId: string,
    quantity: number = 1,
    variantId?: string,
  ) => {
    const res = await api.post("/cart", {
      productId,
      quantity,
      ...(variantId ? { variantId } : {}),
    });
    return res.data;
  },

  updateQuantity: async (itemId: string, quantity: number) => {
    const res = await api.patch(`/cart/${itemId}`, { quantity });
    return res.data;
  },

  removeItem: async (itemId: string) => {
    const res = await api.delete(`/cart/${itemId}`);
    return res.data;
  },

  clearCart: async () => {
    const res = await api.delete("/cart/clear");
    return res.data;
  },
};
