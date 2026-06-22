import api from "./api";

export interface WishlistItem {
  id: string;
  productId: string;
  product: {
    id: string;
    title: string;
    price: number;
    images: string[];
    type: string;
  };
}

export const wishlistApi = {
  getWishlist: async (): Promise<WishlistItem[]> => {
    const res = await api.get("/wishlist");
    return res.data;
  },

  addToWishlist: async (productId: string) => {
    const res = await api.post("/wishlist", { productId });
    return res.data;
  },

  removeFromWishlist: async (productId: string) => {
    const res = await api.delete(`/wishlist/${productId}`);
    return res.data;
  },

  clearWishlist: async () => {
    const res = await api.delete("/wishlist");
    return res.data;
  },
};
